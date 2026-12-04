import { z } from "zod";

/*
 * What the LLM writes. Everything else on a card (title, dates, intensity, cycle links) comes from the
 * engine, so the model never restates or invents a fact the page already shows.
 */

/** One to four bullets: each a full sentence of at most two lines (docs/voice.md, rule 1). */
const bullets = z.array(z.string().min(1).max(240)).min(1).max(4);

export const transitReadingSchema = z.object({
  summary: z.string().min(1).max(900).describe("Two to four sentences: what the transit stirs up, when, and in which area of life."),
  positives: bullets.describe("Positive impacts"),
  negatives: bullets.describe("Negative impacts"),
  attention: bullets.describe("What to watch out for, tied to dates where possible"),
  opportunities: bullets.describe("Opportunities, tied to dates where possible"),
});
export type TransitReadingText = z.infer<typeof transitReadingSchema>;

export const periodSummarySchema = z.object({
  theme: z.string().min(1).max(80).describe("A short phrase naming the period's main theme, with no subtitle or wordplay."),
  body: z.string().min(1).max(1200).describe("Three to six sentences on what the period holds and how the main transits combine."),
  focus: bullets.describe("What the period favors, each a full sentence about the moment, never a task to do"),
  avoid: bullets.describe("What the period makes harder, each a full sentence about the moment, never an order"),
  // Optional because summaries written before dated advice existed do not have it
  days: z
    .array(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), text: z.string().min(1).max(240) }))
    .max(8)
    .optional()
    .describe("Each piece of advice tied to one date of the period, as yyyy-mm-dd plus a full sentence on what that day favors; the calendar shows it on that day"),
});
export type PeriodSummaryText = z.infer<typeof periodSummarySchema>;

export const periodThemeSchema = z.object({
  theme: z.string().min(1).max(80).describe("A short phrase naming this part of the year's main theme, with no subtitle or wordplay."),
});
export type PeriodThemeText = z.infer<typeof periodThemeSchema>;

export const daySummarySchema = z.object({
  summary: z.string().min(1).max(420).describe("One or two sentences, at most 60 words, on what the day holds and what it favors."),
});
export type DaySummaryText = z.infer<typeof daySummarySchema>;
