export interface TokenCount {
  before: number;
  after: number;
}

// Counts with the on-device model's tokenizer.
// Every message adds a few control tokens, so the empty message is subtracted.
export async function countTokens(
  session: LanguageModel,
  text: string,
  signal: AbortSignal,
): Promise<number> {
  const [withText, empty] = await Promise.all([
    session.measureContextUsage(text, { signal }),
    session.measureContextUsage("", { signal }),
  ]);
  return withText - empty;
}

export function savedTokens({ before, after }: TokenCount): {
  tokens: number;
  percent: number;
} {
  const tokens = before - after;
  return {
    tokens,
    percent: before > 0 ? Math.round((tokens / before) * 100) : 0,
  };
}
