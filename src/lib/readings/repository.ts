import "server-only";
import type { Db } from "@/lib/db";

/*
 * Stored readings. A reading is identified by person, plan year, language, kind and reference (a transit
 * cycle id, the year, or a month "2027-08"). One written by an older engine version counts as missing,
 * since the facts behind it may have changed.
 */

export const READING_KINDS = ["transit", "year", "month", "week", "day"] as const;
export type ReadingKind = (typeof READING_KINDS)[number];
export type ReadingKey = { personId: string; year: number; locale: string; kind: ReadingKind; ref: string };
export type ReadingUsage = { inputTokens: number; outputTokens: number };

type Row = { content: string };

/** The reference a period theme is stored under: "2027-period-1" for the part of the year before the birthday. */
export const periodRef = (year: number, index: number) => `${year}-period-${index + 1}`;
export const isPeriodRef = (ref: string) => /^\d{4}-period-\d+$/.test(ref);

export function findReading<T>(db: Db, key: ReadingKey, engineVersion: number): T | null {
  const row = db
    .prepare(
      `SELECT content FROM readings
       WHERE person_id = @personId AND year = @year AND locale = @locale AND kind = @kind AND ref = @ref AND engine_version = @engineVersion`,
    )
    .get({ ...key, engineVersion }) as Row | undefined;
  return row ? (JSON.parse(row.content) as T) : null;
}

/**
 * Every current reading of a plan in one query, looked up by kind and reference: the plan page shows hundreds
 * (each day of the year among them), which one query per reading would make slow.
 */
export function planReadings(db: Db, plan: Omit<ReadingKey, "kind" | "ref">, engineVersion: number) {
  const rows = db
    .prepare(
      `SELECT kind, ref, content FROM readings
       WHERE person_id = @personId AND year = @year AND locale = @locale AND engine_version = @engineVersion`,
    )
    .all({ ...plan, engineVersion }) as { kind: ReadingKind; ref: string; content: string }[];
  const byKey = new Map(rows.map((r) => [`${r.kind}:${r.ref}`, r.content]));
  return <T>(kind: ReadingKind, ref: string): T | null => {
    const content = byKey.get(`${kind}:${ref}`);
    return content === undefined ? null : (JSON.parse(content) as T);
  };
}

export function saveReading(db: Db, key: ReadingKey, content: unknown, meta: { engineVersion: number; model: string; usage: ReadingUsage }) {
  db.prepare("INSERT INTO usage (kind, model, input_tokens, output_tokens) VALUES (?, ?, ?, ?)").run(
    key.kind,
    meta.model,
    meta.usage.inputTokens,
    meta.usage.outputTokens,
  );
  db.prepare(
    `INSERT OR REPLACE INTO readings (person_id, year, locale, kind, ref, engine_version, model, content, input_tokens, output_tokens)
     VALUES (@personId, @year, @locale, @kind, @ref, @engineVersion, @model, @content, @inputTokens, @outputTokens)`,
  ).run({ ...key, engineVersion: meta.engineVersion, model: meta.model, content: JSON.stringify(content), ...meta.usage });
}

/** Readings depend on the birth data, so editing a person discards theirs. */
export function deleteReadings(db: Db, personId: string) {
  db.prepare("DELETE FROM readings WHERE person_id = ?").run(personId);
}

/** The language a plan's readings are written in (ADR 0005), or null when the plan does not exist. */
export function planLocale(db: Db, personId: string, year: number): string | null {
  const row = db.prepare("SELECT reading_locale FROM plans WHERE person_id = ? AND year = ?").get(personId, year) as
    | { reading_locale: string }
    | undefined;
  return row?.reading_locale ?? null;
}

/** Readings written and tokens used per day on this computer's clock, oldest first. */
export type UsageDay = { day: string; readings: number; inputTokens: number; outputTokens: number };

export function usageByDay(db: Db): UsageDay[] {
  return db
    .prepare(
      `SELECT date(created_at, 'localtime') AS day, count(*) AS readings, sum(input_tokens) AS inputTokens, sum(output_tokens) AS outputTokens
       FROM usage GROUP BY day ORDER BY day`,
    )
    .all() as UsageDay[];
}
