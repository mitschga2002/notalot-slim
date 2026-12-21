import "./style.css";

const apis = {
  "Prompt API": "LanguageModel" in window,
  "Document Picture-in-Picture": "documentPictureInPicture" in window,
};

const list = document.querySelector<HTMLUListElement>("#support")!;

for (const [name, supported] of Object.entries(apis)) {
  const item = document.createElement("li");
  item.textContent = `${name}: ${supported ? "available" : "not available"}`;
  list.append(item);
}
