import type { ApiSupport } from "@/lib/support";

export function renderSupportList(
  list: HTMLUListElement,
  apis: readonly ApiSupport[],
): void {
  const items = apis.map(({ name, supported }) => {
    const item = document.createElement("li");
    item.textContent = `${name}: ${supported ? "available" : "not available"}`;
    return item;
  });
  list.replaceChildren(...items);
}
