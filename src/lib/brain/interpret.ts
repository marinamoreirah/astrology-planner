import "server-only";
import { generateText, Output, type LanguageModel, type LanguageModelUsage } from "ai";
import type { z } from "zod";
import type { Locale } from "@/i18n/config";
import type { MonthFacts, PeriodFacts, TransitFacts, YearFacts } from "./facts";
import { systemPrompt } from "./methodology";
import {
  periodSummarySchema,
  periodThemeSchema,
  transitReadingSchema,
  type PeriodSummaryText,
  type PeriodThemeText,
  type TransitReadingText,
} from "./schemas";

/*
 * One call per reading: the prompt of the reading's language as the system message, the facts as JSON,
 * and a schema the answer must match. The model is passed in, so tests run against a mock and never spend money.
 */

export type Context = {
  model: LanguageModel;
  locale: Locale;
  goals?: string;
  /** Problems found in a previous answer, which this call must fix. */
  feedback?: string[];
  /** Receives the tokens each call used, for cost tracking. */
  onUsage?: (usage: LanguageModelUsage) => void;
};

async function write<T>(schema: z.ZodType<T>, task: string, facts: unknown, { model, locale, goals, feedback, onUsage }: Context): Promise<T> {
  const parts = [task, `<facts>\n${JSON.stringify(facts, null, 2)}\n</facts>`];
  if (goals?.trim()) parts.push(`The person's goals for the year, in their own words:\n<goals>\n${goals.trim()}\n</goals>`);
  if (feedback?.length) {
    parts.push(`A previous answer broke these voice rules. Rewrite the passages involved and keep everything else:\n${feedback.map((f) => `- ${f}`).join("\n")}`);
  }
  const { output, usage } = await generateText({
    model,
    output: Output.object({ schema }),
    // The instructions are the same for every reading in a language, so Anthropic can serve them from cache
    instructions: { role: "system", content: systemPrompt(locale), providerOptions: { anthropic: { cacheControl: { type: "ephemeral" } } } },
    prompt: parts.join("\n\n"),
  });
  onUsage?.(usage);
  return output;
}

export function interpretTransit(facts: TransitFacts, ctx: Context): Promise<TransitReadingText> {
  return write(transitReadingSchema, "Write the reading for this transit.", facts, ctx);
}

export function interpretYear(facts: YearFacts, ctx: Context): Promise<PeriodSummaryText> {
  return write(periodSummarySchema, `Write the summary of the year ${facts.year}: its theme, how the key transits combine, and what to lean into or avoid.`, facts, ctx);
}

export function interpretMonth(facts: MonthFacts, ctx: Context): Promise<PeriodSummaryText> {
  return write(periodSummarySchema, `Write the summary of the month ${facts.month}: its theme, the transits and Moons that mark it, and what to lean into or avoid.`, facts, ctx);
}

export function interpretPeriodTheme(facts: PeriodFacts, ctx: Context): Promise<PeriodThemeText> {
  const span = facts.until ? `from ${facts.from} until ${facts.until}` : `from ${facts.from} to the end of ${facts.year}`;
  return write(
    periodThemeSchema,
    `Name the main theme of this part of ${facts.year}, ${span}, in one short phrase. Ground it in the house of the profection, the solar return and the strongest transits.`,
    facts,
    ctx,
  );
}
