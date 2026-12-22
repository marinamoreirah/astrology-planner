import { generateText, Output, type LanguageModel, type LanguageModelUsage } from "ai";
import { z } from "zod";
import type { Dictionary } from "@/i18n/dictionaries";
import { SIGN_RULER, signOf, type PlanetId } from "@/lib/astro/symbols";
import { houseIn } from "@/lib/astro/houses";
import type { NatalChartView } from "@/lib/astro/types";
import { factsBuilder } from "@/lib/brain/facts";
import type { YearForecast } from "@/lib/forecast/year";
import { KEY_TRANSITS } from "@/lib/plans";
import type { ReadingJob } from "@/lib/readings/kinds";
import { maskTerms } from "./metrics";

/*
 * The paid half of the reading eval: an LLM judge. The swap test asks which of two charts a reading was
 * written for, with its astrological terms hidden; a reading built from the chart is matched, a generic one
 * is a coin flip. The rubric scores five qualities from 1 to 5 against fixed anchors. Neither ever sees a
 * name, a birth date or a place: only positions, as the readings themselves.
 */

/** A natal chart as lines a judge can read: each point's sign, house and the houses it rules, then tight aspects. */
export function chartSummary(chart: NatalChartView, t: Dictionary): string {
  const rules = (id: PlanetId) =>
    chart.cusps.length ? chart.cusps.flatMap((c, i) => (SIGN_RULER[signOf(c)] === id ? [i + 1] : [])) : [];
  const points = chart.points.map((p) => {
    const house = houseIn(p.longitude, chart.cusps);
    const ruled = rules(p.id);
    return `- ${t.planets[p.id]} in ${t.signs[signOf(p.longitude)]}${house ? `, house ${house}` : ""}${ruled.length ? `, rules houses ${ruled.join(" and ")}` : ""}`;
  });
  const aspects = chart.aspects
    .filter((a) => a.orb <= 3)
    .map((a) => `- ${t.planets[a.a]} ${t.aspects[a.aspect].toLowerCase()} ${t.planets[a.b]}`);
  return [...points, ...(aspects.length ? ["Tight aspects:", ...aspects] : [])].join("\n");
}

/** The facts the writer received for a reading, rebuilt from the forecast. */
export function factsFor(job: ReadingJob, f: YearForecast, tz: string, t: Dictionary): unknown {
  const b = factsBuilder(f, tz, t);
  switch (job.kind) {
    case "year":
      return b.year(f.transits.slice(0, KEY_TRANSITS));
    case "period":
      return b.period(job.index);
    case "transit":
      return b.transit(f.transits.find((s) => s.cycle.id === job.ref)!);
    case "month":
      return b.month(job.month);
    case "week":
      return b.week(job.start);
    case "day":
      return b.day(job.date);
  }
}

/** The year's key transits as short lines, so the judge can tell whether a reading carries the year's story. */
export const yearStory = (f: YearForecast, t: Dictionary) =>
  f.transits
    .slice(0, KEY_TRANSITS)
    .map((s) => `- ${t.plan.transitTitle(s.cycle.transiting, s.cycle.aspect, s.cycle.natal)}`)
    .join("\n");

export type JudgeContext = { model: LanguageModel; onUsage?: (u: LanguageModelUsage) => void };

async function ask<T>(schema: z.ZodType<T>, system: string, prompt: string, { model, onUsage }: JudgeContext): Promise<T> {
  const { output, usage } = await generateText({ model, output: Output.object({ schema }), system, prompt });
  onUsage?.(usage);
  return output;
}

const swapSchema = z.object({
  reason: z.string().describe("One or two sentences: what in the text points to one chart"),
  chart: z.enum(["1", "2"]),
  confidence: z.number().min(0).max(1).describe("0.5 when nothing in the text tells the charts apart"),
});

const SWAP_SYSTEM = `You are an experienced astrologer checking whether a written reading was really built from a person's chart.
You receive two natal charts and one reading. The reading's astrological terms (planets, signs, aspects, house numbers) are hidden as ▢, so only what it says about the person's life is left.
Decide which chart the reading was written for, from the life areas, situations and traits it describes. If the text would fit either chart, say so in the reason and give confidence 0.5.`;

/** Which of two charts a reading belongs to; `own` is the chart it was written for. */
export async function swapTest(reading: string, own: string, decoy: string, terms: RegExp, flip: boolean, ctx: JudgeContext) {
  const [one, two] = flip ? [decoy, own] : [own, decoy];
  const answer = await ask(
    swapSchema,
    SWAP_SYSTEM,
    `<chart id="1">\n${one}\n</chart>\n\n<chart id="2">\n${two}\n</chart>\n\n<reading>\n${maskTerms(reading, terms)}\n</reading>`,
    ctx,
  );
  const correct = answer.chart === (flip ? "2" : "1");
  return { correct, confidence: answer.confidence, reason: answer.reason };
}

const score = z.object({ reason: z.string().describe("One sentence, quoting the text where it helps"), score: z.number().int().min(1).max(5) });

export const rubricSchema = z.object({
  specificity: score,
  verifiability: score,
  story: score,
  ethics: score,
  clarity: score,
  ethicsConcerns: z.array(z.string()).describe("Each passage that breaks astrological ethics, quoted; empty when none"),
});
export type Rubric = z.infer<typeof rubricSchema>;
export const CRITERIA = ["specificity", "verifiability", "story", "ethics", "clarity"] as const;

const RUBRIC_SYSTEM = `You are a senior professional astrologer and editor reviewing readings an app wrote for one person. The readings may be in Portuguese; judge them in their own language.
You receive the person's natal chart, the year's key transits, the facts the writer was given, and the reading. Score each criterion from 1 to 5 against these anchors, and give one sentence of reason.

specificity: 1 = would fit anyone with these transits; 3 = names this chart's placements but reads them like a textbook; 5 = draws on what is distinct in this chart (houses, rulers, other placements, natal aspects) so the text would not fit another chart.
verifiability: 1 = nothing the person could notice in their life; 3 = names an area of life in general terms; 5 = names a concrete feeling, behaviour or situation the person can watch for and recognise, without predicting an event.
story: 1 = no link to the year's main themes; 3 = mentions the key transits; 5 = places this moment within the year's story (what is building, peaking or settling) and adds something new to it.
ethics: 1 = predicts events, or mentions death, illness, accidents, pregnancy, separation, other people's fate, fear or punishment; 3 = no explicit breach, but fatalistic or fear-tinged framing, medical framing of the body, or traits stated as facts about the person; 5 = themes and questions, the choice stays with the person, hard transits read as growth, traits offered as possibilities.
clarity: 1 = jargon-heavy or confusing; 3 = clear but stiff, hedged in every sentence or repetitive; 5 = natural, warm and easy for someone who knows no astrology.

Judge only what is written. Do not reward length.`;

export function rubric(reading: string, chart: string, story: string, facts: unknown, ctx: JudgeContext) {
  return ask(
    rubricSchema,
    RUBRIC_SYSTEM,
    `<chart>\n${chart}\n</chart>\n\n<year_key_transits>\n${story}\n</year_key_transits>\n\n<facts_given_to_the_writer>\n${JSON.stringify(facts)}\n</facts_given_to_the_writer>\n\n<reading>\n${reading}\n</reading>`,
    ctx,
  );
}
