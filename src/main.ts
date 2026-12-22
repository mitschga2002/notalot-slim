import "@/style.css";
import { ModelLoader } from "@/lib/model";
import { Slimmer } from "@/lib/slimmer";
import { setUpCopy } from "@/ui/copy";
import { find } from "@/ui/dom";
import { setUpFloat } from "@/ui/float";
import { renderModelStatus, type ModelStatusElements } from "@/ui/modelStatus";
import { renderSlimForm, type SlimFormElements } from "@/ui/slimForm";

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
const slimElements: SlimFormElements = {
  status: find("#slim-status"),
  result: find("#slim-result"),
  submit: find<HTMLButtonElement>("#slim-submit"),
  cancel: find<HTMLButtonElement>("#slim-cancel"),
  stats: find("#slim-stats"),
  saved: find("#slim-saved"),
  details: find("#slim-details"),
};
const slimForm = find<HTMLFormElement>("#slim-form");
const promptInput = find<HTMLTextAreaElement>("#slim-prompt");
const downloadDialog = find<HTMLDialogElement>("#download-dialog");

// Model
let needsDownload = false;
const model = new ModelLoader((state) => {
  if (state.kind === "idle") needsDownload = !state.downloading;
  if (state.kind === "ready") needsDownload = false;
  renderModelStatus(modelElements, state);
  slimElements.submit.disabled = state.kind !== "ready";
  if (state.kind === "ready") promptInput.focus();
});

// A new download is confirmed first, because it is large.
modelElements.start.addEventListener("click", () => {
  if (needsDownload) downloadDialog.showModal();
  else void model.load();
});
downloadDialog.addEventListener("close", () => {
  if (downloadDialog.returnValue === "download") void model.load();
  downloadDialog.returnValue = "";
});
modelElements.cancel.addEventListener("click", () => model.cancel());
void model.check();

// Slimming
const slimmer = new Slimmer((state) => renderSlimForm(slimElements, state));
slimForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (model.session) void slimmer.run(model.session, promptInput.value);
});
slimElements.cancel.addEventListener("click", () => slimmer.cancel());

// "required" lets a prompt of only spaces through.
promptInput.addEventListener("input", () => {
  promptInput.setCustomValidity(
    promptInput.value.trim() ? "" : "Write a prompt first.",
  );
});
promptInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
    event.preventDefault();
    slimForm.requestSubmit();
  }
});

setUpCopy(
  find<HTMLButtonElement>("#slim-copy"),
  find("#slim-copy span"),
  slimElements.result,
  slimElements.status,
);
setUpFloat(
  find<HTMLButtonElement>("#float"),
  find("#float-status"),
  find("#tool"),
);
