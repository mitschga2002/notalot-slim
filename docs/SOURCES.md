# Sources

## Footprint per token

All values come from the benchmark that notalot uses:

- Jegham, Abdelatti, Koh, Elmoubarki, Hendawi (2025). _How Hungry is AI?
  Benchmarking Energy, Water, and Carbon Footprint of LLM Inference._
  [arXiv:2505.09598](https://arxiv.org/abs/2505.09598), v6.
- Data: notalot's `data/Data_Cleaning_Final.csv`, vendored from
  [HowHungryisAIDashboard](https://github.com/Nidhal-Jegham/HowHungryisAIDashboard).

The row used is **GPT-4o (ChatGPT)**, API ID `chatgpt-4o-latest`, tier **Short**,
hosted on Microsoft Azure:

| Per query | Value      |
| --------- | ---------- |
| Energy    | 0.42693 Wh |
| CO₂e      | 0.14546 g  |
| Water     | 1.94335 mL |

A "Short" query has 100 input and 300 output tokens. As in notalot's
`src/lib/powerCalculator.ts`, an output token costs 3.5 times an input token, so
one input token gets 1 / (100 + 3.5 × 300) = 1/1150 of the query's footprint.

## Differences from notalot

- Only one model and one tier, so no CSV parsing and no model matching.
- CO₂ and water come straight from the benchmark row. notalot instead
  multiplies the energy by Azure's average PUE (1.12), CIF and WUE. The row's
  CO₂ equals its energy × CIF (0.34) without an extra PUE factor, which shows
  that the benchmark's energy already includes PUE.

## Limits

- Tokens are counted by Chrome's on-device model (Gemini Nano), not by GPT-4o.
- Always the "Short" tier: a chat under 800 tokens in total.
- Only input tokens count. A shorter prompt may also get a shorter answer,
  which is not included.
- Other models, providers and regions differ, often by several times.

## Design

Colours, chips and drawings follow notalot's Figma file ("notalot", page
"App · 960 × 740", Home screen sentence). `src/assets/drawings/*-light.svg` are
copied unchanged from notalot's `src/assets/drawings/`.
