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
  progress: number | null;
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
    case "loading":
    case "ready":
      return view("");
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
  const loading = state.kind === "checking" || state.kind === "loading";
  els.loading.hidden = !loading;
  els.section.hidden = loading || state.kind === "ready";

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
