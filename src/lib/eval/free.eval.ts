import { test } from "vitest";
import { getDictionary } from "@/i18n/dictionaries";
import { db } from "@/lib/db";
import { yearForecast } from "@/lib/forecast/year";
import { refOf } from "@/lib/readings/kinds";
import { freeMetrics } from "./metrics";
import { renderFree } from "./report";
import { pickSample } from "./sample";
import { evalLabel, evalPlan, storedReadings, writeOutput } from "./setup";

/*
 * `npm run eval:free`: the free metrics over every stored reading of a plan (a whole year of days and weeks).
 * No model call. The page goes to mockups/eval/free-<label>.html. It also lists the sample the paid round
 * judges, and whether each of its readings is stored.
 */
test("free metrics of the stored readings", () => {
  const plan = evalPlan(db());
  const readings = storedReadings(db(), plan);
  const free = freeMetrics(readings, plan.locale, getDictionary(plan.locale));
  const title = `Free metrics · ${evalLabel()} · ${plan.year} · ${plan.locale}`;
  const path = writeOutput(`free-${evalLabel()}`, renderFree(title, free), { year: plan.year, locale: plan.locale, free });
  console.log(`\n${readings.length} readings · ${path}\n`);
  for (const [kind, m] of Object.entries(free)) {
    console.log(
      `${kind.padEnd(8)} ${String(m!.count).padStart(4)} readings · openings ${Math.round(m!.distinctOpenings * 100)}% distinct · ${m!.repeated.count} sequences in ${m!.repeated.threshold}+ · ethics ${m!.ethics.length} · gendered ${m!.gendered.length}`,
    );
  }

  const stored = new Set(readings.map((r) => `${r.kind}:${r.ref}`));
  console.log("\nSample of the paid round:");
  for (const { job, why } of pickSample(yearForecast(plan.person, plan.year), plan.person.city.tz)) {
    const ref = refOf(job, plan.year);
    console.log(`${stored.has(`${job.kind}:${ref}`) ? "✓" : "·"} ${job.kind.padEnd(8)} ${ref.padEnd(32)} ${why}`);
  }
});
