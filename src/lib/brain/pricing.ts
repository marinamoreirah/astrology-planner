/*
 * A rough cost estimate shown before writing a batch of readings. Prices are US$ per million tokens from the
 * providers' price lists; models not listed get no estimate rather than a guess. The token averages come
 * from real readings written with the prompts in docs/prompts.
 */

const PRICES: Record<string, { input: number; output: number }> = {
  "claude-opus-5-5": { input: 4, output: 20 },
  "claude-sonnet-5-5": { input: 2, output: 10 },
  "claude-haiku-5-5": { input: 0.1, output: 0.5 },
};

// Measured on a full 2027 plan (23 readings), counting the voice rewrites some readings need
const AVERAGE = { input: 5600, output: 2700 };

/** Estimated cost in US$ of writing `count` readings with `model`, or null when its price is unknown. */
export function estimateCost(model: string, count: number): number | null {
  const price = PRICES[model];
  if (!price) return null;
  return (count * (AVERAGE.input * price.input + AVERAGE.output * price.output)) / 1_000_000;
}
