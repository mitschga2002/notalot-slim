import "@/style.css";
import { checkSupport } from "@/lib/support";
import { ModelLoader } from "@/lib/model";
import { Slimmer } from "@/lib/slimmer";
import { renderSupportList } from "@/ui/supportList";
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

renderSupportList(find<HTMLUListElement>("#support"), checkSupport(window));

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
    await navigator.clipboard.writeText(slimElements.result.textContent);
    showStatus(slimElements, "Copied.");
  } catch {
    showStatus(
      slimElements,
      "Couldn't copy. Select the text and copy it yourself.",
    );
  }
});
