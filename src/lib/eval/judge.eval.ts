import { test } from "vitest";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { LanguageModelUsage } from "ai";
import { getDictionary } from "@/i18n/dictionaries";
import { ENGINE_VERSION } from "@/lib/astro/natal";
import { db, openDb, type Db } from "@/lib/db";
import { readingFor } from "@/lib/brain/generate";
import { languageModel, providerConfig } from "@/lib/brain/provider";
import { yearForecast } from "@/lib/forecast/year";
import { findReading } from "@/lib/readings/repository";
import { refOf } from "@/lib/readings/kinds";
import { llmChoice } from "@/lib/settings/repository";
import { SAO_PAULO, TOKYO, storedPerson } from "@/test/fixtures";
import { chartSummary, factsFor, rubric, swapTest, yearStory, type JudgeContext } from "./judge";
import { freeMetrics, readingText, termPattern, type StoredReading } from "./metrics";
import { renderRun, type EvalRun, type ItemResult, type Usage } from "./report";
import { pickSample } from "./sample";
import { evalLabel, evalPlan, writeOutput } from "./setup";

/*
 * `npm run eval`: the paid round of the reading eval. It BILLS the key in .env.local: about 70 judge calls
 * (the swap test against two fictional charts, plus the rubric) for the 23 readings of the sample.
 *
 * EVAL_SOURCE=stored (default) judges the readings stored in the database. EVAL_SOURCE=write first writes the
 * sample with the current code into a copy of the database (23 more calls), so the person's readings are never
 * touched. EVAL_LABEL names the round (default "baseline"); every other round is shown next to the baseline.
 * EVAL_JUDGE_MODEL picks another model of the same provider for the judge.
 */

/** Two fictional people, far from the person's chart, to swap readings against. */
const DECOYS = [
  storedPerson({ birthDate: "1985-03-21", birthTime: "14:30", city: SAO_PAULO }),
  storedPerson({ birthDate: "1999-07-12", birthTime: "08:10", city: TOKYO, houseSystem: "wholeSign" }),
];

/** Runs `work` over `items`, `limit` at a time, keeping their order. */
async function pool<T, R>(items: T[], limit: number, work: (item: T, index: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await work(items[i], i);
      }
    }),
  );
  return out;
}

const counter = (): Usage & { add: (u: LanguageModelUsage) => void } => {
  const u = { inputTokens: 0, outputTokens: 0, add: (x: LanguageModelUsage) => ((u.inputTokens += x.inputTokens ?? 0), (u.outputTokens += x.outputTokens ?? 0)) };
  return u;
};

test("reading eval", { timeout: 60 * 60_000 }, async () => {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const main = db();
  const plan = evalPlan(main);
  const config = providerConfig(process.env, llmChoice(main));
  if (!config.ok) throw new Error(`Provider not ready: ${config.problem}.`);
  const judgeModel = process.env.EVAL_JUDGE_MODEL ?? config.model;
  const ctx: JudgeContext & { usage: ReturnType<typeof counter> } = { model: languageModel({ ...config, model: judgeModel }), usage: counter() };
  ctx.onUsage = ctx.usage.add;

  const t = getDictionary(plan.locale);
  const forecast = yearForecast(plan.person, plan.year);
  const sample = pickSample(forecast, plan.person.city.tz);
  const source = process.env.EVAL_SOURCE === "write" ? "write" : "stored";

  // The readings to judge: stored ones, or written now into a copy of the database
  const writer = counter();
  let read: Db = main;
  let tmp: string | undefined;
  if (source === "write") {
    tmp = mkdtempSync(join(tmpdir(), "astro-eval-"));
    await main.backup(join(tmp, "eval.db"));
    read = openDb(join(tmp, "eval.db"));
    const before = read.prepare("SELECT COALESCE(SUM(input_tokens),0) AS i, COALESCE(SUM(output_tokens),0) AS o FROM usage").get() as { i: number; o: number };
    const target = { personId: plan.person.id, year: plan.year, locale: plan.locale };
    await pool(sample, 4, async ({ job }) => {
      const result = await readingFor(target, job, { db: read, regenerate: true });
      if (!result.ok) console.warn(`Could not write ${job.kind}: ${result.problem}`);
    });
    const after = read.prepare("SELECT COALESCE(SUM(input_tokens),0) AS i, COALESCE(SUM(output_tokens),0) AS o FROM usage").get() as { i: number; o: number };
    writer.inputTokens = after.i - before.i;
    writer.outputTokens = after.o - before.o;
  }

  const ownChart = chartSummary(forecast.chart, t);
  const decoyCharts = DECOYS.map((p) => chartSummary(yearForecast(p, plan.year).chart, t));
  const story = yearStory(forecast, t);
  const terms = termPattern(t);

  const items: ItemResult[] = await pool(sample, 4, async ({ job, why }, index) => {
    const ref = refOf(job, plan.year);
    const content = findReading<unknown>(read, { personId: plan.person.id, year: plan.year, locale: plan.locale, kind: job.kind, ref }, ENGINE_VERSION);
    if (!content) return { kind: job.kind, ref, why, swap: [] };
    const text = readingText(content);
    const [swap, judged] = await Promise.all([
      Promise.all(decoyCharts.map((decoy, d) => swapTest(text, ownChart, decoy, terms, (index + d) % 2 === 1, ctx))),
      rubric(text, ownChart, story, factsFor(job, forecast, plan.person.city.tz, t), ctx),
    ]);
    console.log(`${job.kind} ${ref}: swap ${swap.map((s) => (s.correct ? "✓" : "✗")).join("")} · rubric ${Object.values(judged).filter((x) => typeof x === "object" && "score" in x).map((x) => (x as { score: number }).score).join(" ")}`);
    return { kind: job.kind, ref, why, text, swap, rubric: judged };
  });

  const sampleReadings: StoredReading[] = items.filter((i) => i.text).map((i) => ({ kind: i.kind, ref: i.ref, content: { text: i.text } }));
  const run: EvalRun = {
    label: evalLabel(),
    createdAt: new Date().toISOString(),
    year: plan.year,
    locale: plan.locale,
    source,
    writerModel: source === "write" ? config.model : undefined,
    judgeModel,
    usage: { writer: { inputTokens: writer.inputTokens, outputTokens: writer.outputTokens }, judge: { inputTokens: ctx.usage.inputTokens, outputTokens: ctx.usage.outputTokens } },
    items,
    free: freeMetrics(sampleReadings, plan.locale, t),
  };

  const baselineFile = join(process.cwd(), "mockups", "eval", "baseline.json");
  const baseline = run.label !== "baseline" && existsSync(baselineFile) ? (JSON.parse(readFileSync(baselineFile, "utf8")) as EvalRun) : undefined;
  const path = writeOutput(run.label, renderRun(run, baseline), run);
  if (tmp) {
    read.close();
    rmSync(tmp, { recursive: true, force: true });
  }
  console.log(`\n${path}\nJudge tokens: ${run.usage.judge.inputTokens} in / ${run.usage.judge.outputTokens} out`);
});
