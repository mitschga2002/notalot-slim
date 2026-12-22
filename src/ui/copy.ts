import { setText } from "@/ui/dom";

export function setUpCopy(
  button: HTMLButtonElement,
  label: HTMLElement,
  source: HTMLElement,
  status: HTMLElement,
): void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const showCopied = (copied: boolean) => {
    button.toggleAttribute("data-copied", copied);
    label.textContent = copied ? "Copied" : "Copy";
  };

  button.addEventListener("click", async () => {
    clearTimeout(timer);
    try {
      // The floating window has its own clipboard.
      const view = button.ownerDocument.defaultView ?? window;
      await view.navigator.clipboard.writeText(source.textContent);
      setText(status, "Copied.");
      showCopied(true);
      timer = setTimeout(() => showCopied(false), 2000);
    } catch {
      showCopied(false);
      setText(status, "Couldn't copy. Select the text and copy it yourself.");
    }
  });
}
