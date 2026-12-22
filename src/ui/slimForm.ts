import type { SlimState } from "@/lib/slimmer";
import { keepFocus } from "@/ui/focus";

export interface SlimFormElements {
  status: HTMLElement;
  result: HTMLElement;
  submit: HTMLButtonElement;
  cancel: HTMLButtonElement;
}

function messageOf(state: SlimState): string {
  switch (state.kind) {
    case "idle":
      return "";
    case "slimming":
      return "Slimming…";
    case "done":
      return "Done.";
    case "cancelled":
      return "Cancelled.";
    case "too-long":
      return "Your prompt is too long for the on-device model.";
    case "error":
      return `Something went wrong: ${state.message}`;
  }
}

export function renderSlimForm(els: SlimFormElements, state: SlimState): void {
  const message = messageOf(state);
  // Only change the live text when it differs, so screen readers don't repeat it.
  if (els.status.textContent !== message) els.status.textContent = message;

  // Model output goes in as text, never as HTML.
  els.result.textContent = "text" in state ? state.text : "";

  keepFocus([els.submit, els.cancel], () => {
    els.submit.hidden = state.kind === "slimming";
    els.cancel.hidden = state.kind !== "slimming";
  });
}
