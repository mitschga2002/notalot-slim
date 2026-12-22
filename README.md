# notalot slim

Shorten a prompt with on-device AI before you send it to a cloud AI, and see the estimated savings in tokens, energy, CO₂e and water.

## Start

Needs Node.js 24 (see `.nvmrc`) and desktop Chrome 148 or newer with about 22 GB of free disk space.

```bash
nvm use
npm install
npm run dev
```

On the first visit, click "Download model" and confirm. If the model is unavailable, see `chrome://on-device-internals`.

## APIs

- [Prompt API](https://developer.chrome.com/docs/ai/prompt-api): downloads the model with progress, streams the short prompt (with Cancel) and counts the tokens.
- [Document Picture-in-Picture](https://developer.chrome.com/docs/web-platform/document-picture-in-picture): the float button moves the tool into its own window. Closing that window moves it back.
- [Dialog](https://developer.mozilla.org/docs/Web/HTML/Element/dialog): "how we count" opens a modal with the formula and the study, without JavaScript (`commandfor`, `closedby`). A second dialog confirms the large model download.

## Limits

- Estimates only. The on-device model counts the tokens; cloud models count slightly differently.
- The footprint assumes GPT-4o in ChatGPT and counts input tokens only. Sources: [docs/SOURCES.md](docs/SOURCES.md).
- The small model sometimes drops a name or date, and rarely returns garbled text. Try again.
- Languages: English, German, French, Spanish and Japanese.

## Demo

1. Paste a long, polite prompt and press "Slim it" (or ⌘/Ctrl + Enter).
2. Point out the savings and the token count, then open "how we count".
3. Copy the short prompt.
4. Click the float button and use the tool next to a ChatGPT tab.
