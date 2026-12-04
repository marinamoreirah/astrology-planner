import "server-only";
import { z } from "zod";
import type { Db } from "@/lib/db";
import { HOUSE_SYSTEMS, TIME_PRECISIONS } from "@/lib/people/types";

/*
 * Backups: everything about a person in one JSON file, so data and paid readings survive a lost database
 * or a move to another computer. The file carries a format name and version; importing checks both and
 * writes all of it or nothing.
 */

const FORMAT = "astrology-planner";
const VERSION = 1;

const city = z.object({
  name: z.string(),
  region: z.string(),
  country: z.string(),
  lat: z.number(),
  lon: z.number(),
  tz: z.string(),
});

const reading = z.object({
  year: z.number().int(),
  locale: z.string(),
  kind: z.enum(["transit", "year", "month"]),
  ref: z.string(),
  engineVersion: z.number().int(),
  model: z.string(),
  content: z.record(z.string(), z.unknown()),
  inputTokens: z.number().int(),
  outputTokens: z.number().int(),
});

const person = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  birthDate: z.string(),
  birthTime: z.string(),
  timePrecision: z.enum(TIME_PRECISIONS),
  city,
  houseSystem: z.enum(HOUSE_SYSTEMS),
  goals: z.string(),
  plans: z.array(z.object({ year: z.number().int(), readingLocale: z.string() })),
  readings: z.array(reading),
});

export const backupSchema = z.object({
  format: z.literal(FORMAT),
  version: z.literal(VERSION),
  exportedAt: z.string(),
  people: z.array(person),
});
export type Backup = z.infer<typeof backupSchema>;

type PersonRow = {
  id: string;
  name: string;
  birth_date: string;
  birth_time: string;
  time_precision: Backup["people"][number]["timePrecision"];
  city: string;
  house_system: Backup["people"][number]["houseSystem"];
  goals: string;
};

/** Everyone, or one person when `personId` is given. */
export function exportBackup(db: Db, personId?: string): Backup {
  const rows = (personId
    ? db.prepare("SELECT * FROM people WHERE id = ?").all(personId)
    : db.prepare("SELECT * FROM people ORDER BY name COLLATE NOCASE").all()) as PersonRow[];
  const plans = db.prepare("SELECT year, reading_locale AS readingLocale FROM plans WHERE person_id = ? ORDER BY year");
  const readings = db.prepare(
    `SELECT year, locale, kind, ref, engine_version AS engineVersion, model, content, input_tokens AS inputTokens, output_tokens AS outputTokens
     FROM readings WHERE person_id = ? ORDER BY year, kind, ref`,
  );
  return {
    format: FORMAT,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    people: rows.map((r) => ({
      id: r.id,
      name: r.name,
      birthDate: r.birth_date,
      birthTime: r.birth_time,
      timePrecision: r.time_precision,
      city: JSON.parse(r.city),
      houseSystem: r.house_system,
      goals: r.goals,
      plans: plans.all(r.id) as Backup["people"][number]["plans"],
      readings: (readings.all(r.id) as (Omit<Backup["people"][number]["readings"][number], "content"> & { content: string })[]).map((x) => ({
        ...x,
        content: JSON.parse(x.content),
      })),
    })),
  };
}

export type ImportResult = { people: number; plans: number; readings: number };

/**
 * Writes a backup into the database in one transaction. A person already here (same id) is replaced by the
 * version in the file, with its plans and readings, so importing the same file twice changes nothing.
 */
export function importBackup(db: Db, backup: Backup): ImportResult {
  const upsert = db.prepare(
    `INSERT INTO people (id, name, birth_date, birth_time, time_precision, city, house_system, goals)
     VALUES (@id, @name, @birthDate, @birthTime, @timePrecision, @city, @houseSystem, @goals)
     ON CONFLICT(id) DO UPDATE SET name = excluded.name, birth_date = excluded.birth_date, birth_time = excluded.birth_time,
       time_precision = excluded.time_precision, city = excluded.city, house_system = excluded.house_system,
       goals = excluded.goals, updated_at = datetime('now')`,
  );
  const clearPlans = db.prepare("DELETE FROM plans WHERE person_id = ?");
  const clearReadings = db.prepare("DELETE FROM readings WHERE person_id = ?");
  const insertPlan = db.prepare("INSERT INTO plans (person_id, year, reading_locale) VALUES (?, ?, ?)");
  const insertReading = db.prepare(
    `INSERT INTO readings (person_id, year, locale, kind, ref, engine_version, model, content, input_tokens, output_tokens)
     VALUES (@personId, @year, @locale, @kind, @ref, @engineVersion, @model, @content, @inputTokens, @outputTokens)`,
  );

  return db.transaction(() => {
    const result: ImportResult = { people: 0, plans: 0, readings: 0 };
    for (const p of backup.people) {
      upsert.run({ ...p, city: JSON.stringify(p.city) });
      clearReadings.run(p.id);
      clearPlans.run(p.id);
      for (const plan of p.plans) insertPlan.run(p.id, plan.year, plan.readingLocale);
      for (const r of p.readings) insertReading.run({ ...r, personId: p.id, content: JSON.stringify(r.content) });
      result.people++;
      result.plans += p.plans.length;
      result.readings += p.readings.length;
    }
    return result;
  })();
}
