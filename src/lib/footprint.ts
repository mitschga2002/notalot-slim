// GPT-4o in ChatGPT, one "Short" query (Jegham et al. 2025). See docs/SOURCES.md.
const QUERY = { energyWh: 0.42693, carbonG: 0.14546, waterMl: 1.94335 };
const INPUT_TOKENS = 100;
const OUTPUT_TOKENS = 300;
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
