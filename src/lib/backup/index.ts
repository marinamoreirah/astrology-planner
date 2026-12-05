import "server-only";
import { z } from "zod";
import type { Db } from "@/lib/db";
import { LOCALES } from "@/i18n/config";
import { BIRTH_TIME, birthDateSchema, citySchema } from "@/lib/people/validation";
import { HOUSE_SYSTEMS, TIME_PRECISIONS } from "@/lib/people/types";
import { findPerson, listPeople } from "@/lib/people/repository";
import { KINDS, READING_KINDS } from "@/lib/readings/kinds";

/*
 * Backups: everything about a person in one JSON file, so data and paid readings survive a lost database
 * or a move to another computer. The file carries a format name and version. Importing checks every field
 * with the same rules the app applies to its own data (the person form, the reading schemas) and writes all
 * of it or nothing, so a file edited by hand can never leave a plan the app cannot open.
 */

// The app was called Astrology Planner when this format was defined; the id stays so every backup keeps importing
const FORMAT = "astrology-planner";
// 2: period themes are readings of their own kind. Version 1 files still import; older apps refuse version 2
const VERSION = 2;

/** Whether no two items share a key: the database holds each person, plan year and reading once. */
const unique = <T>(items: T[], key: (item: T) => string) => new Set(items.map(key)).size === items.length;

/** Version 1 files stored a period theme as a "year" reading under a "2027-period-1" reference. */
const PERIOD_REF = /^\d{4}-period-\d+$/;
const upgradeReading = (r: unknown) =>
  r && typeof r === "object" && "kind" in r && r.kind === "year" && "ref" in r && typeof r.ref === "string" && PERIOD_REF.test(r.ref)
    ? { ...r, kind: "period" }
    : r;

const reading = z.preprocess(
  upgradeReading,
  z
  .object({
    year: z.number().int(),
    locale: z.enum(LOCALES),
    kind: z.enum(READING_KINDS),
    ref: z.string().min(1),
    engineVersion: z.number().int(),
    model: z.string(),
    content: z.unknown(),
    inputTokens: z.number().int(),
    outputTokens: z.number().int(),
  })
  // The content must match the schema the LLM's answer was checked against when written
  .refine((r) => KINDS[r.kind].content.safeParse(r.content).success, { path: ["content"] }),
);

const person = z
  .object({
    id: z.string().min(1),
    name: z.string().trim().min(1),
    birthDate: birthDateSchema,
    birthTime: z.string(),
    timePrecision: z.enum(TIME_PRECISIONS),
    city: citySchema,
    houseSystem: z.enum(HOUSE_SYSTEMS),
    goals: z.string(),
    // Older files also name a reading language per plan. Readings now follow the app's language, so it is dropped
    plans: z.array(z.object({ year: z.number().int() })).refine((plans) => unique(plans, (p) => String(p.year)), "Duplicate plan year"),
    readings: z.array(reading).refine((readings) => unique(readings, (r) => [r.year, r.locale, r.kind, r.ref].join("|")), "Duplicate reading"),
  })
  // A time is required unless it is unknown, as in the person form
  .refine((p) => (p.timePrecision === "unknown" ? p.birthTime === "" : BIRTH_TIME.test(p.birthTime)), { path: ["birthTime"] });

export const backupSchema = z.object({
  format: z.literal(FORMAT),
  version: z.union([z.literal(1), z.literal(VERSION)]),
  exportedAt: z.string(),
  people: z.array(person).refine((people) => unique(people, (p) => p.id), "Duplicate person"),
});
export type Backup = z.infer<typeof backupSchema>;

type BackupPerson = Backup["people"][number];
type BackupReading = BackupPerson["readings"][number];

/** Everyone, or one person when `personId` is given. */
export function exportBackup(db: Db, personId?: string): Backup {
  const people = personId ? [findPerson(db, personId)].filter((p) => p !== null) : listPeople(db);
  const plans = db.prepare("SELECT year FROM plans WHERE person_id = ? ORDER BY year");
  const readings = db.prepare(
    `SELECT year, locale, kind, ref, engine_version AS engineVersion, model, content, input_tokens AS inputTokens, output_tokens AS outputTokens
     FROM readings WHERE person_id = ? ORDER BY year, kind, ref`,
  );
  return {
    format: FORMAT,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    // Fields are listed one by one: the file format must not change when the app's Person type does
    people: people.map((p) => ({
      id: p.id,
      name: p.name,
      birthDate: p.birthDate,
      birthTime: p.birthTime,
      timePrecision: p.timePrecision,
      city: p.city,
      houseSystem: p.houseSystem,
      goals: p.goals,
      plans: plans.all(p.id) as BackupPerson["plans"],
      readings: (readings.all(p.id) as (Omit<BackupReading, "content"> & { content: string })[]).map((r) => ({
        ...r,
        content: JSON.parse(r.content),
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
  const insertPlan = db.prepare("INSERT INTO plans (person_id, year) VALUES (?, ?)");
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
      for (const plan of p.plans) insertPlan.run(p.id, plan.year);
      for (const r of p.readings) insertReading.run({ ...r, personId: p.id, content: JSON.stringify(r.content) });
      result.people++;
      result.plans += p.plans.length;
      result.readings += p.readings.length;
    }
    return result;
  })();
}
