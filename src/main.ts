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
  statsList: find<HTMLDListElement>("#slim-stats dl"),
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
find<HTMLFormElement>("#slim-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if (model.session) void slimmer.run(model.session, promptInput.value);
});
slimElements.cancel.addEventListener("click", () => slimmer.cancel());
slimElements.copy.addEventListener("click", async () => {
  try {
    // Only the focused window may copy, which may be the floating one.
    const view = slimElements.copy.ownerDocument.defaultView ?? window;
    await view.navigator.clipboard.writeText(slimElements.result.textContent);
    showStatus(slimElements, "Copied.");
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
  floatButton.textContent = floating ? "Bring back" : "Float";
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
