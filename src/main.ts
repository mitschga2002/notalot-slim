import "@/style.css";
import { checkSupport } from "@/lib/support";
import { renderSupportList } from "@/ui/supportList";

const supportList = document.querySelector<HTMLUListElement>("#support");
if (!supportList) throw new Error("Missing #support in index.html");

renderSupportList(supportList, checkSupport(window));
