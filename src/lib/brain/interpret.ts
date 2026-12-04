import "server-only";
import { generateText, Output, type LanguageModel } from "ai";
import type { Locale } from "@/i18n/config";
import type { TransitFacts, YearFacts } from "./facts";
import { systemPrompt } from "./methodology";
import { periodSummarySchema, transitReadingSchema, type PeriodSummaryText, type TransitReadingText } from "./schemas";

/*
 * One call per reading: the methodology and voice guide as the system prompt, the facts as JSON, and a
 * schema the answer must match. The model is passed in, so tests run against a mock and never spend money.
 */

type Context = { model: LanguageModel; locale: Locale; goals?: string };

const goalsBlock = (goals?: string) => (goals?.trim() ? `\n\nThe person's goals for the year, in their own words:\n<goals>\n${goals.trim()}\n</goals>` : "");

export async function interpretTransit(facts: TransitFacts, { model, locale, goals }: Context): Promise<TransitReadingText> {
  const { output } = await generateText({
    model,
    system: systemPrompt(locale),
    output: Output.object({ schema: transitReadingSchema }),
    prompt: `Write the reading for this transit.\n\n<facts>\n${JSON.stringify(facts, null, 2)}\n</facts>${goalsBlock(goals)}`,
  });
  return output;
}

export async function interpretYear(facts: YearFacts, { model, locale, goals }: Context): Promise<PeriodSummaryText> {
  const { output } = await generateText({
    model,
    system: systemPrompt(locale),
    output: Output.object({ schema: periodSummarySchema }),
    prompt: `Write the summary of the year ${facts.year}: its theme, how the key transits combine, and what to lean into or avoid.\n\n<facts>\n${JSON.stringify(facts, null, 2)}\n</facts>${goalsBlock(goals)}`,
  });
  return output;
}
