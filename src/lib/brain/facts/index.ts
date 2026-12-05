import type { Dictionary } from "@/i18n/dictionaries";
import type { ScoredTransit, YearForecast } from "@/lib/forecast/year";
import { factsContext } from "./context";
import { dayFacts, monthFacts, weekFacts } from "./span";
import { transitFacts } from "./transit";
import { periodFacts, yearFacts } from "./year";

/*
 * The facts sent to the LLM. Privacy rule (AGENTS.md): only what the interpretation needs. No name, birth
 * date, birth time or place ever leaves the machine; the chart appears only as the signs and houses of the
 * points a transit touches, and dates are the civil dates of the events themselves.
 * Planets, signs and aspects are named in the reading's language, so the model never copies an English term
 * into a Portuguese text.
 */

export type * from "./types";

/** The facts of each reading kind for one plan, in the reading's language. */
export function factsBuilder(f: YearForecast, tz: string, t: Dictionary) {
  const ctx = factsContext(f, tz, t);
  return {
    transit: (s: ScoredTransit) => transitFacts(ctx, s),
    year: (keyTransits: ScoredTransit[]) => yearFacts(ctx, keyTransits),
    period: (index: number) => periodFacts(ctx, index),
    month: (month: number) => monthFacts(ctx, month),
    week: (start: string) => weekFacts(ctx, start),
    day: (date: string) => dayFacts(ctx, date),
  };
}
