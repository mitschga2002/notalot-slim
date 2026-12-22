// Hiding a focused button loses the focus. This moves it to the button now shown.
export function keepFocus(
  buttons: readonly HTMLElement[],
  update: () => void,
): void {
  const focused = buttons.find(
    (button) => button === button.ownerDocument.activeElement,
  );
  update();
  if (focused && !focused.checkVisibility()) {
    buttons.find((button) => button.checkVisibility())?.focus();
  }
}
