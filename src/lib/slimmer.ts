import { messageOf } from "@/lib/errors";
import { toUserMessage } from "@/lib/slimPrompt";
import { countTokens, type TokenCount } from "@/lib/tokens";

export type SlimState =
  | { kind: "idle" }
  | { kind: "slimming"; text: string }
  | { kind: "done"; text: string; tokens: TokenCount }
  | { kind: "cancelled"; text: string }
  | { kind: "too-long" }
  | { kind: "error"; message: string };

export class Slimmer {
  private controller: AbortController | null = null;
  private readonly onChange: (state: SlimState) => void;

  constructor(onChange: (state: SlimState) => void) {
    this.onChange = onChange;
  }

  async run(session: LanguageModel, prompt: string): Promise<void> {
    if (this.controller) return;
    prompt = prompt.trim();
    const controller = new AbortController();
    this.controller = controller;
    const { signal } = controller;
    let text = "";
    let run: LanguageModel | null = null;
    this.onChange({ kind: "slimming", text });

    try {
      // A fresh copy, so earlier prompts don't mix in.
      run = await session.clone({ signal });
      const stream = run.promptStreaming(toUserMessage(prompt), {
        signal,
      });
      for await (const chunk of stream) {
        text += chunk;
        this.onChange({ kind: "slimming", text });
      }
      text = text.trim();
      if (!text) throw new Error("The model returned nothing. Try again.");
      const [before, after] = await Promise.all([
        countTokens(run, prompt, signal),
        countTokens(run, text, signal),
      ]);
      this.onChange({ kind: "done", text, tokens: { before, after } });
    } catch (error) {
      if (signal.aborted) this.onChange({ kind: "cancelled", text });
      else if (
        error instanceof DOMException &&
        error.name === "QuotaExceededError"
      )
        this.onChange({ kind: "too-long" });
      else this.onChange({ kind: "error", message: messageOf(error) });
    } finally {
      run?.destroy();
      this.controller = null;
    }
  }

  cancel(): void {
    this.controller?.abort();
  }
}
