import "@/style.css";
import { ModelLoader } from "@/lib/model";
import { Slimmer } from "@/lib/slimmer";
import { floatTool } from "@/ui/float";
import { renderModelStatus, type ModelStatusElements } from "@/ui/modelStatus";
import {
  renderSlimForm,
  showStatus,
  type SlimFormElements,
} from "@/ui/slimForm";

function find<T extends HTMLElement>(selector: string): T {
  const element = document.querySelector<T>(selector);
  if (!element) throw new Error(`Missing ${selector} in index.html`);
  return element;
}

const modelElements: ModelStatusElements = {
  section: find("#model"),
  loading: find("#model-loading"),
  status: find("#model-status"),
  progressBox: find("#model-progress-box"),
  progress: find<HTMLProgressElement>("#model-progress"),
  percent: find("#model-percent"),
  start: find<HTMLButtonElement>("#model-start"),
  cancel: find<HTMLButtonElement>("#model-cancel"),
};
const promptInput = find<HTMLTextAreaElement>("#slim-prompt");
const slimElements: SlimFormElements = {
  status: find("#slim-status"),
  result: find("#slim-result"),
  submit: find<HTMLButtonElement>("#slim-submit"),
  cancel: find<HTMLButtonElement>("#slim-cancel"),
  copy: find<HTMLButtonElement>("#slim-copy"),
  stats: find("#slim-stats"),
  saved: find("#slim-saved"),
  details: find("#slim-details"),
};

const model = new ModelLoader((state) => {
  renderModelStatus(modelElements, state);
  slimElements.submit.disabled = state.kind !== "ready";
  if (state.kind === "ready") promptInput.focus();
});
modelElements.start.addEventListener("click", () => void model.load());
modelElements.cancel.addEventListener("click", () => model.cancel());
void model.check();

const slimmer = new Slimmer((state) => renderSlimForm(slimElements, state));
const slimForm = find<HTMLFormElement>("#slim-form");
slimForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (model.session) void slimmer.run(model.session, promptInput.value);
});
// ⌘/Ctrl + Enter slims. requestSubmit() still checks that the prompt isn't empty.
promptInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    slimForm.requestSubmit();
  }
});
slimElements.cancel.addEventListener("click", () => slimmer.cancel());
// The status sits by "Slim it", so the button shows a check for 2 seconds too.
const copyLabel = find("#slim-copy span");
function showCopied(copied: boolean): void {
  slimElements.copy.toggleAttribute("data-copied", copied);
  copyLabel.textContent = copied ? "Copied" : "Copy";
}

slimElements.copy.addEventListener("click", async () => {
  try {
    // Only the focused window may copy, which may be the floating one.
    const view = slimElements.copy.ownerDocument.defaultView ?? window;
    await view.navigator.clipboard.writeText(slimElements.result.textContent);
    showStatus(slimElements, "Copied.");
    showCopied(true);
    setTimeout(() => showCopied(false), 2000);
  } catch {
    showStatus(
      slimElements,
      "Couldn't copy. Select the text and copy it yourself.",
    );
  }
});

const floatButton = find<HTMLButtonElement>("#float");
const floatingNote = find("#floating-note");
const tool = find("#tool");

function showFloating(floating: boolean): void {
  floatButton.setAttribute("aria-pressed", String(floating));
  floatingNote.hidden = !floating;
}

if ("documentPictureInPicture" in window) {
  floatButton.hidden = false;
  floatButton.addEventListener("click", async () => {
    const pip = documentPictureInPicture.window;
    if (pip) return pip.close();
    await floatTool(tool, () => showFloating(false));
    showFloating(true);
  });
}
