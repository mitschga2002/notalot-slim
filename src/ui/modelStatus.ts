import type { ModelState } from "@/lib/model";
import { keepFocus } from "@/ui/focus";

export interface ModelStatusElements {
  section: HTMLElement;
  loading: HTMLElement;
  status: HTMLElement;
  progressBox: HTMLElement;
  progress: HTMLProgressElement;
  percent: HTMLElement;
  start: HTMLButtonElement;
  cancel: HTMLButtonElement;
}

interface View {
  message: string;
  // Download progress from 0 to 1, null hides the bar.
  progress: number | null;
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
      return view("Loading the model…");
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
  // While checking and loading, only the small row by "Slim it" shows.
  // Once the model is ready there is nothing to show.
  const loading = state.kind === "checking" || state.kind === "loading";
  els.loading.hidden = !loading;
  els.section.hidden = loading || state.kind === "ready";

  // Only change the live text when it differs, so screen readers don't repeat it.
  if (els.status.textContent !== current.message)
    els.status.textContent = current.message;

  if (current.progress !== null) {
    els.progress.value = current.progress;
    els.percent.textContent = `${Math.round(current.progress * 100)} %`;
  }

  keepFocus([els.start, els.cancel], () => {
    els.progressBox.hidden = current.progress === null;
    els.start.hidden = current.start === null;
    els.start.textContent = current.start ?? "";
  });
}
