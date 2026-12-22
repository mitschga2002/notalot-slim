import "@/style.css";
import { checkSupport } from "@/lib/support";
import { ModelLoader } from "@/lib/model";
import { renderSupportList } from "@/ui/supportList";
import { renderModelStatus, type ModelStatusElements } from "@/ui/modelStatus";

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
};

const model = new ModelLoader((state) => renderModelStatus(modelElements, state));
modelElements.start.addEventListener("click", () => void model.load());
find("#model-cancel").addEventListener("click", () => model.cancel());
void model.check();
