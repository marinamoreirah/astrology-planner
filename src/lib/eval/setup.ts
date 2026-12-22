import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@/i18n/config";
import { ENGINE_VERSION } from "@/lib/astro/natal";
import type { Db } from "@/lib/db";
import { listPeople } from "@/lib/people/repository";
import type { Person } from "@/lib/people/types";
import type { ReadingKind } from "@/lib/readings/kinds";
import type { StoredReading } from "./metrics";

/*
 * What both eval runners share: the plan they read (the first person in the database, their first plan year
 * and the language most of its readings are in, each overridable) and where the pages go.
 */

export type EvalPlan = { person: Person; year: number; locale: Locale };

export function evalPlan(db: Db, env = process.env): EvalPlan {
  const people = listPeople(db);
  const person = (env.EVAL_PERSON ? people.find((p) => p.id === env.EVAL_PERSON) : people[0]) ?? null;
  if (!person) throw new Error("No person in the database. Add one in the app first.");
  const year = env.EVAL_YEAR ? Number(env.EVAL_YEAR) : person.planYears[0];
  if (!person.planYears.includes(year)) throw new Error(`${year} is not planned for this person.`);
  const counts = db
    .prepare("SELECT locale, COUNT(*) AS n FROM readings WHERE person_id = ? AND year = ? AND engine_version = ? GROUP BY locale ORDER BY n DESC")
    .all(person.id, year, ENGINE_VERSION) as { locale: Locale; n: number }[];
  const locale = (env.EVAL_LOCALE as Locale | undefined) ?? counts[0]?.locale ?? "pt-BR";
  return { person, year, locale };
}

/** Every current reading of the plan. */
export function storedReadings(db: Db, { person, year, locale }: EvalPlan): StoredReading[] {
  const rows = db
    .prepare("SELECT kind, ref, content FROM readings WHERE person_id = ? AND year = ? AND locale = ? AND engine_version = ? ORDER BY kind, ref")
    .all(person.id, year, locale, ENGINE_VERSION) as { kind: ReadingKind; ref: string; content: string }[];
  return rows.map((r) => ({ kind: r.kind, ref: r.ref, content: JSON.parse(r.content) }));
}

/** Writes a page and its data to mockups/eval/ (ignored by git: they quote the person's readings). */
export function writeOutput(name: string, html: string, data: unknown) {
  const dir = join(process.cwd(), "mockups", "eval");
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.html`), html);
  writeFileSync(join(dir, `${name}.json`), JSON.stringify(data, null, 1));
  return join("mockups", "eval", `${name}.html`);
}

/** The round's name: EVAL_LABEL, "baseline" by default. Letters, digits and dashes only, since it names files. */
export const evalLabel = (env = process.env) => (env.EVAL_LABEL ?? "baseline").replace(/[^\w-]/g, "-");
