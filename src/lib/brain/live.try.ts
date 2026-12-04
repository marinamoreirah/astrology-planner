import { test } from "vitest";
import { existsSync } from "node:fs";
import { db } from "@/lib/db";
import { listPeople } from "@/lib/people/repository";
import { yearForecast } from "@/lib/forecast/year";
import { voiceIssues } from "@/lib/voice/rules.mjs";
import { getDictionary } from "@/i18n/dictionaries";
import { factsBuilder } from "./facts";
import { interpretTransit } from "./interpret";
import { languageModel, providerConfig } from "./provider";

/*
 * Manual check against the real provider: `npm run try:reading`. It makes ONE billed call with the key in
 * .env.local and prints the reading for the strongest 2027 transit of the first person in the database.
 * It is not part of `npm test`, so CI never calls a provider.
 */
test("one real reading", { timeout: 180_000 }, async () => {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const config = providerConfig();
  if (!config.ok) throw new Error(`Provider not ready: ${config.problem}. Run npm run setup.`);

  const person = listPeople(db())[0];
  if (!person) throw new Error("Add a person in the app first.");
  const forecast = yearForecast(person, 2027);
  // READING_TRANSIT=jupiter-trine-mc picks a transit by its id; the default is the strongest of the year
  const wanted = process.env.READING_TRANSIT;
  const top = wanted ? forecast.transits.find((s) => s.cycle.id.startsWith(wanted)) : forecast.transits[0];
  if (!top) throw new Error(`No 2027 transit starts with "${wanted}".`);
  const locale = (process.env.READING_LOCALE as "en" | "pt-BR") ?? "pt-BR";

  const started = Date.now();
  const reading = await interpretTransit(factsBuilder(forecast, person.city.tz, getDictionary(locale)).transit(top), {
    model: languageModel(config),
    locale,
    // READING_GOALS=off leaves the goals out, to see how much they steer the reading
    goals: process.env.READING_GOALS === "off" ? undefined : person.goals,
    onUsage: (u) => console.log(`\nTokens: ${JSON.stringify(u)}`),
  });
  const text = [reading.summary, ...reading.positives, ...reading.negatives, ...reading.attention, ...reading.opportunities];
  console.log(`\n${config.provider} · ${config.model} · ${((Date.now() - started) / 1000).toFixed(1)}s · ${top.cycle.id}\n`);
  console.log(JSON.stringify(reading, null, 2));
  console.log(`\nVoice issues: ${JSON.stringify(text.flatMap(voiceIssues))}`);
});
