import type { SlimState } from "@/lib/slimmer";
import { savedTokens, type TokenCount } from "@/lib/tokens";
import { keepFocus } from "@/ui/focus";

export interface SlimFormElements {
  status: HTMLElement;
  result: HTMLElement;
  submit: HTMLButtonElement;
  cancel: HTMLButtonElement;
  copy: HTMLButtonElement;
  stats: HTMLElement;
  statsList: HTMLDListElement;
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

function statsOf(tokens: TokenCount): [string, string][] {
  const saved = savedTokens(tokens);
  return [
    ["Tokens before", `≈ ${tokens.before}`],
    ["Tokens after", `≈ ${tokens.after}`],
    ["Saved", `≈ ${saved.tokens} (${saved.percent} %)`],
  ];
}

function textElement(tag: "dt" | "dd", text: string): HTMLElement {
  const element = document.createElement(tag);
  element.textContent = text;
  return element;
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
  els.copy.hidden = state.kind !== "done";

  els.stats.hidden = state.kind !== "done";
  if (state.kind === "done") {
    els.statsList.replaceChildren(
      ...statsOf(state.tokens).flatMap(([label, value]) => [
        textElement("dt", label),
        textElement("dd", value),
      ]),
    );
  }
}
