// GPT-4o in ChatGPT, one "Short" benchmark query: 100 input + 300 output tokens.
// From notalot's data (Jegham et al. 2025), see docs/SOURCES.md.
const QUERY = { energyWh: 0.42693, carbonG: 0.14546, waterMl: 1.94335 };
const INPUT_TOKENS = 100;
const OUTPUT_TOKENS = 300;
// As in notalot: an output token costs 3.5 times an input token.
const OUTPUT_TOKEN_WEIGHT = 3.5;

const SHARE_PER_INPUT_TOKEN =
  1 / (INPUT_TOKENS + OUTPUT_TOKEN_WEIGHT * OUTPUT_TOKENS);

export interface Footprint {
  energyWh: number;
  carbonG: number;
  waterMl: number;
}

export function footprintOfInputTokens(tokens: number): Footprint {
  const share = tokens * SHARE_PER_INPUT_TOKEN;
  return {
    energyWh: QUERY.energyWh * share,
    carbonG: QUERY.carbonG * share,
    waterMl: QUERY.waterMl * share,
  };
}
