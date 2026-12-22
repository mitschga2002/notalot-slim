export async function floatTool(
  tool: HTMLElement,
  onBack: () => void,
): Promise<void> {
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
    placeholder.replaceWith(tool);
    onBack();
  });
}
