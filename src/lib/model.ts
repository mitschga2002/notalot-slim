import { messageOf } from "@/lib/errors";
import { SYSTEM_PROMPT } from "@/lib/slimPrompt";

// The model's languages. The rewrite must keep the prompt's language.
const LANGUAGES = ["en", "de", "fr", "es", "ja"];

// availability() and create() need the same options.
const OPTIONS: LanguageModelCreateCoreOptions = {
  expectedInputs: [{ type: "text", languages: LANGUAGES }],
  expectedOutputs: [{ type: "text", languages: LANGUAGES }],
};

export type ModelState =
  | { kind: "checking" }
  | { kind: "unsupported" }
  | { kind: "unavailable" }
  | { kind: "idle"; downloading: boolean }
  | { kind: "downloading"; loaded: number }
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "cancelled" }
  | { kind: "error"; message: string };

// Checks, downloads and loads the on-device model.
export class ModelLoader {
  session: LanguageModel | null = null;
  private controller: AbortController | null = null;
  private readonly onChange: (state: ModelState) => void;

  constructor(onChange: (state: ModelState) => void) {
    this.onChange = onChange;
  }

  async check(): Promise<void> {
    this.onChange({ kind: "checking" });
    try {
      if (!("LanguageModel" in window))
        return this.onChange({ kind: "unsupported" });

      const availability = await LanguageModel.availability(OPTIONS);
      if (availability === "unavailable")
        return this.onChange({ kind: "unavailable" });

      // Without a download no click is needed.
      if (availability === "available") return this.load();
      this.onChange({
        kind: "idle",
        downloading: availability === "downloading",
      });
    } catch (error) {
      this.fail(error);
    }
  }

  // A download needs a click, so call this from a click handler.
  async load(): Promise<void> {
    const controller = new AbortController();
    this.controller = controller;
    this.onChange({ kind: "checking" });

    try {
      const download =
        (await LanguageModel.availability(OPTIONS)) !== "available";
      this.onChange(
        download ? { kind: "downloading", loaded: 0 } : { kind: "loading" },
      );

      this.session = await LanguageModel.create({
        ...OPTIONS,
        initialPrompts: [{ role: "system", content: SYSTEM_PROMPT }],
        signal: controller.signal,
        monitor: (monitor) => {
          monitor.addEventListener("downloadprogress", ({ loaded }) => {
            if (!download) return;
            // At 1 the download is done and Chrome loads the model.
            this.onChange(
              loaded < 1
                ? { kind: "downloading", loaded }
                : { kind: "loading" },
            );
          });
        },
      });
      this.onChange({ kind: "ready" });
    } catch (error) {
      if (controller.signal.aborted) this.onChange({ kind: "cancelled" });
      else this.fail(error);
    } finally {
      this.controller = null;
    }
  }

  cancel(): void {
    this.controller?.abort();
  }

  private fail(error: unknown): void {
    this.onChange({ kind: "error", message: messageOf(error) });
  }
}
