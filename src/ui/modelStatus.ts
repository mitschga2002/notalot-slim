import type { ModelState } from "@/lib/model";
import { keepFocus } from "@/ui/focus";

export interface ModelStatusElements {
  section: HTMLElement;
  status: HTMLElement;
  progressBox: HTMLElement;
  progress: HTMLProgressElement;
  percent: HTMLElement;
  start: HTMLButtonElement;
  cancel: HTMLButtonElement;
}

interface View {
  message: string;
  // null hides the progress bar, "unknown" shows it without a value.
  progress: number | "unknown" | null;
  // Label of the start button, null hides it.
  start: string | null;
}

function view(
  message: string,
  start: string | null = null,
  progress: View["progress"] = null,
): View {
  return { message, start, progress };
}

function viewOf(state: ModelState): View {
  switch (state.kind) {
    case "checking":
      return view("Checking the on-device model…");
    case "unsupported":
      return view(
        "This browser has no Prompt API. Use desktop Chrome 148 or newer.",
      );
    case "unavailable":
      return view(
        "Chrome can't run the on-device model here. See chrome://on-device-internals.",
      );
    case "idle":
      return state.downloading
        ? view("Chrome is already downloading the model.", "Continue download")
        : view("The model needs a one-time download.", "Download model");
    case "downloading":
      return view("Downloading the model…", null, state.loaded);
    case "loading":
      return view("Loading the model…", null, "unknown");
    case "ready":
      return view("Model ready.");
    case "cancelled":
      return view("Cancelled.", "Load model");
    case "error":
      return view(`Something went wrong: ${state.message}`, "Try again");
  }
}

export function renderModelStatus(
  els: ModelStatusElements,
  state: ModelState,
): void {
  const current = viewOf(state);
  // Once the model is ready there is nothing to show.
  els.section.hidden = state.kind === "ready";

  // Only change the live text when it differs, so screen readers don't repeat it.
  if (els.status.textContent !== current.message)
    els.status.textContent = current.message;

  if (typeof current.progress === "number") {
    els.progress.value = current.progress;
    els.percent.textContent = `${Math.round(current.progress * 100)} %`;
  } else {
    els.progress.removeAttribute("value");
    els.percent.textContent = "";
  }

  keepFocus([els.start, els.cancel], () => {
    els.progressBox.hidden = current.progress === null;
    els.start.hidden = current.start === null;
    els.start.textContent = current.start ?? "";
  });
}
