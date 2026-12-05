import { z } from "zod";
import type { YearForecast } from "@/lib/forecast/year";
import { daySummarySchema, periodSummarySchema, periodThemeSchema, transitReadingSchema } from "@/lib/brain/schemas";
import { addDays, isoOf, weekStartOf } from "@/lib/format";
import { KEY_TRANSITS } from "@/lib/plans";

/*
 * Every kind of reading, in one table. Each entry says what a request for it carries, the reference it is stored
 * under, the schema its text must match, which batch writes it, and every one a plan has. The readings route,
 * the stored readings, the plan page's missing jobs and backups all read this table, so a new kind is added
 * here (plus its generator in src/lib/brain/generate.ts, which TypeScript asks for).
 */

type Forecast = Pick<YearForecast, "year" | "periods" | "transits">;

/** The batches a person can write at once: the base always, the weeks and the days when they ask for them. */
export type Batch = "base" | "weeks" | "days";

/** The fields a job shape describes. (z.infer of an empty object is a record of nothing, which no job satisfies.) */
type Fields<S extends z.ZodRawShape> = { [P in keyof S]: z.infer<S[P]> };

function kind<S extends z.ZodRawShape>(def: {
  /** What a request for this kind carries, besides the plan and the kind. */
  job: S;
  /** The schema the LLM's answer is checked against, and a backup's content too. */
  content: z.ZodType;
  batch: Batch;
  /** The reference the reading is stored under, unique within its plan, language and kind. */
  ref: (job: Fields<S>, year: number) => string;
  /** Every reading of this kind the plan has, in the order the plan lists them. */
  all: (forecast: Forecast) => Fields<S>[];
}) {
  return def;
}

/** Every day of a year, or every Sunday that starts one of its weeks, as yyyy-mm-dd. */
function datesOf(year: number, from: string, step: number) {
  const dates: string[] = [];
  for (let date = from; date <= isoOf(year, 12, 31); date = addDays(date, step)) dates.push(date);
  return dates;
}

export const KINDS = {
  year: kind({ job: {}, content: periodSummarySchema, batch: "base", ref: (_, year) => String(year), all: () => [{}] }),
  /** The short theme of one part of the year: 0 before the birthday, 1 after. */
  period: kind({
    job: { index: z.number().int().min(0) },
    content: periodThemeSchema,
    batch: "base",
    ref: ({ index }, year) => `${year}-period-${index + 1}`,
    all: (f) => f.periods.map((_, index) => ({ index })),
  }),
  /** A transit cycle, by its id. The plan's key transits are written with the base. */
  transit: kind({
    job: { ref: z.string() },
    content: transitReadingSchema,
    batch: "base",
    ref: ({ ref }) => ref,
    all: (f) => f.transits.slice(0, KEY_TRANSITS).map((s) => ({ ref: s.cycle.id })),
  }),
  month: kind({
    job: { month: z.number().int() },
    content: periodSummarySchema,
    batch: "base",
    ref: ({ month }, year) => `${year}-${String(month).padStart(2, "0")}`,
    all: () => Array.from({ length: 12 }, (_, i) => ({ month: i + 1 })),
  }),
  /** A week, by the date of its Sunday, as the calendar shows it. */
  week: kind({
    job: { start: z.string() },
    content: periodSummarySchema,
    batch: "weeks",
    ref: ({ start }) => start,
    all: (f) => datesOf(f.year, weekStartOf(isoOf(f.year, 1, 1)), 7).map((start) => ({ start })),
  }),
  day: kind({
    job: { date: z.string() },
    content: daySummarySchema,
    batch: "days",
    ref: ({ date }) => date,
    all: (f) => datesOf(f.year, isoOf(f.year, 1, 1), 1).map((date) => ({ date })),
  }),
};

export type ReadingKind = keyof typeof KINDS;
export const READING_KINDS = Object.keys(KINDS) as [ReadingKind, ...ReadingKind[]];

/** A request for one reading of kind K. */
export type JobOf<K extends ReadingKind> = { kind: K } & Fields<(typeof KINDS)[K]["job"]>;
/** A request for any one reading: what the readings route takes and the write buttons send. */
export type ReadingJob = { [K in ReadingKind]: JobOf<K> }[ReadingKind];

/** The reference a reading is stored under in a plan of `year`. */
export const refOf = (job: ReadingJob, year: number) => (KINDS[job.kind].ref as (job: ReadingJob, year: number) => string)(job, year);

/** The schema of a request for any reading, with `extra` fields shared by every kind (the plan, for the route). */
export function jobSchema<S extends z.ZodRawShape>(extra: S) {
  const options = READING_KINDS.map((k) => z.object({ ...extra, kind: z.literal(k), ...KINDS[k].job }));
  return z.discriminatedUnion("kind", options as unknown as [z.ZodObject, ...z.ZodObject[]]) as unknown as z.ZodType<
    ReadingJob & Fields<S>
  >;
}

export type MissingJobs = Record<Batch, ReadingJob[]>;

/** The readings a plan still lacks, by batch, in the order the plan lists them. `has` says whether one is stored. */
export function missingJobs(forecast: Forecast, has: (kind: ReadingKind, ref: string) => boolean): MissingJobs {
  const missing: MissingJobs = { base: [], weeks: [], days: [] };
  for (const k of READING_KINDS) {
    for (const fields of KINDS[k].all(forecast)) {
      const job = { kind: k, ...fields } as ReadingJob;
      if (!has(k, refOf(job, forecast.year))) missing[KINDS[k].batch].push(job);
    }
  }
  return missing;
}

/** What the write card can offer: the base, then the base with the weeks, then with the days too. */
export type WriteChoice = { scope: Batch; jobs: ReadingJob[] };

/**
 * The choices worth offering, each adding readings to the one before: a choice that writes nothing, or nothing more
 * than the one before it, is left out. Once the base is written the weeks and days can still be added; with
 * nothing missing there is no choice at all.
 */
export function writeChoices(missing: MissingJobs): WriteChoice[] {
  const choices: WriteChoice[] = [
    { scope: "base", jobs: missing.base },
    { scope: "weeks", jobs: [...missing.base, ...missing.weeks] },
    { scope: "days", jobs: [...missing.base, ...missing.weeks, ...missing.days] },
  ];
  return choices.filter((c, i) => c.jobs.length > (i === 0 ? 0 : choices[i - 1].jobs.length));
}
