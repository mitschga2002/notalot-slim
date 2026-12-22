import type { SlimState } from "@/lib/slimmer";
import { footprintOfInputTokens } from "@/lib/footprint";
import { savedTokens, type TokenCount } from "@/lib/tokens";
import { keepFocus } from "@/ui/focus";
import glass from "@/assets/drawings/glass-light.svg";
import cup from "@/assets/drawings/cup-light.svg";
import tree from "@/assets/drawings/tree-light.svg";

export interface SlimFormElements {
  status: HTMLElement;
  result: HTMLElement;
  submit: HTMLButtonElement;
  cancel: HTMLButtonElement;
  copy: HTMLButtonElement;
  stats: HTMLElement;
  saved: HTMLElement;
  details: HTMLElement;
}

function messageOf(state: SlimState): string {
  switch (state.kind) {
    case "idle":
      return "";
    case "slimming":
      return "Slimming…";
    case "done":
      return state.tokens.after < state.tokens.before
        ? "Done."
        : "Done, but the result isn't shorter than your prompt.";
    case "cancelled":
      return "Cancelled.";
    case "too-long":
      return "Your prompt is too long for the on-device model.";
    case "error":
      return `Something went wrong: ${state.message}`;
  }
}

const number = new Intl.NumberFormat("en", { maximumSignificantDigits: 2 });

// A number in a chip, like notalot's home screen.
function chip(text: string, drawing?: string): HTMLElement {
  const mark = document.createElement("mark");
  mark.textContent = text;
  if (drawing) {
    const image = document.createElement("img");
    image.src = drawing;
    image.alt = "";
    mark.append(image);
  }
  return mark;
}

function savedSentence(tokens: TokenCount): (string | HTMLElement)[] {
  const saved = savedTokens(tokens);
  if (saved.tokens <= 0) return ["No tokens saved."];

  const footprint = footprintOfInputTokens(saved.tokens);
  return [
    "Saved ",
    chip(String(saved.tokens)),
    " tokens, ",
    chip(`${number.format(footprint.waterMl)} mL`, glass),
    " of water, ",
    chip(`${number.format(footprint.energyWh * 1000)} mWh`, cup),
    " of energy and ",
    chip(`${number.format(footprint.carbonG * 1000)} mg`, tree),
    " of CO₂e.",
  ];
}

function detailsOf(tokens: TokenCount): string {
  const { percent } = savedTokens(tokens);
  const change = percent >= 0 ? `${percent} % fewer` : `${-percent} % more`;
  return `${tokens.before} → ${tokens.after} tokens · ${change} · GPT-4o`;
}

// Only changes the live text when it differs, so screen readers don't repeat it.
export function showStatus(els: SlimFormElements, message: string): void {
  if (els.status.textContent !== message) els.status.textContent = message;
}

export function renderSlimForm(els: SlimFormElements, state: SlimState): void {
  showStatus(els, messageOf(state));

  // Model output goes in as text, never as HTML.
  els.result.textContent = "text" in state ? state.text : "";

  keepFocus([els.submit, els.cancel], () => {
    els.submit.hidden = state.kind === "slimming";
    els.cancel.hidden = state.kind !== "slimming";
  });

  els.stats.hidden = state.kind !== "done";
  if (state.kind === "done") {
    els.saved.replaceChildren(...savedSentence(state.tokens));
    els.details.textContent = detailsOf(state.tokens);
  }
}
