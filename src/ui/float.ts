import { messageOf } from "@/lib/errors";
import { setText } from "@/ui/dom";

async function floatTool(tool: HTMLElement, onBack: () => void): Promise<void> {
  const pip = await documentPictureInPicture.requestWindow({
    width: 420,
    height: 640,
  });
  pip.document.documentElement.lang = document.documentElement.lang;

  for (const style of document.head.querySelectorAll(
    "style, link[rel='stylesheet']",
  )) {
    pip.document.head.append(style.cloneNode(true));
  }

  const placeholder = document.createComment("tool");
  tool.before(placeholder);
  pip.document.body.append(tool);

  pip.addEventListener("pagehide", () => {
    for (const dialog of tool.querySelectorAll<HTMLDialogElement>(
      "dialog[open]",
    )) {
      dialog.close();
    }
    placeholder.replaceWith(tool);
    onBack();
  });
}

export function setUpFloat(
  button: HTMLButtonElement,
  status: HTMLElement,
  tool: HTMLElement,
): void {
  if (!("documentPictureInPicture" in window)) return;
  button.hidden = false;

  const showFloating = (floating: boolean) => {
    button.setAttribute("aria-pressed", String(floating));
    setText(status, floating ? "The tool is in a floating window." : "");
  };

  button.addEventListener("click", async () => {
    const pip = documentPictureInPicture.window;
    if (pip) return pip.close();

    button.disabled = true;
    try {
      await floatTool(tool, () => showFloating(false));
      showFloating(true);
    } catch (error) {
      setText(status, `Couldn't open the floating window: ${messageOf(error)}`);
    } finally {
      button.disabled = false;
    }
  });
}
