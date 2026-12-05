import "server-only";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import Database from "better-sqlite3";

/*
 * The local SQLite database (ADR 0001). One file, created on first use, at DATABASE_PATH
 * (default ./data/astrology.db). Migrations run in order and are tracked with PRAGMA user_version.
 */

export const MIGRATIONS = [
  // 1: people and their yearly plans
  `
  CREATE TABLE people (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    birth_date TEXT NOT NULL,
    birth_time TEXT NOT NULL,
    time_precision TEXT NOT NULL CHECK (time_precision IN ('exact', 'approximate', 'unknown')),
    city TEXT NOT NULL,
    house_system TEXT NOT NULL CHECK (house_system IN ('placidus', 'wholeSign')),
    goals TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE plans (
    person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    reading_locale TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (person_id, year)
  );
  `,
  // 2: readings written by the LLM, generated once and reused (milestone 3)
  `
  CREATE TABLE readings (
    person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    locale TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('transit', 'year', 'month')),
    ref TEXT NOT NULL,
    engine_version INTEGER NOT NULL,
    model TEXT NOT NULL,
    content TEXT NOT NULL,
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (person_id, year, locale, kind, ref)
  );
  `,
  // 3: week and day readings. SQLite cannot change a CHECK constraint, so the table is rebuilt with the rows
  `
  CREATE TABLE readings_new (
    person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    locale TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('transit', 'year', 'month', 'week', 'day')),
    ref TEXT NOT NULL,
    engine_version INTEGER NOT NULL,
    model TEXT NOT NULL,
    content TEXT NOT NULL,
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (person_id, year, locale, kind, ref)
  );
  INSERT INTO readings_new (person_id, year, locale, kind, ref, engine_version, model, content, input_tokens, output_tokens, created_at)
    SELECT person_id, year, locale, kind, ref, engine_version, model, content, input_tokens, output_tokens, created_at FROM readings;
  DROP TABLE readings;
  ALTER TABLE readings_new RENAME TO readings;
  `,
  // 4: choices made in the app (provider, model, prices; never the API key), and one row per reading written,
  // so the usage view counts readings written again, which replace their stored text
  `
  CREATE TABLE settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE usage (
    id INTEGER PRIMARY KEY,
    kind TEXT NOT NULL,
    model TEXT NOT NULL,
    input_tokens INTEGER NOT NULL,
    output_tokens INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  INSERT INTO usage (kind, model, input_tokens, output_tokens, created_at)
    SELECT kind, model, input_tokens, output_tokens, created_at FROM readings;
  `,
  // 5: readings follow the app's language, not a language fixed per plan (ADR 0005, revised)
  `
  ALTER TABLE plans DROP COLUMN reading_locale;
  `,
  // 6: period themes become readings of their own kind, instead of "year" readings under a period reference,
  // so every kind lives in the registry (src/lib/readings/kinds.ts). The CHECK constraint is rebuilt as in 3
  `
  CREATE TABLE readings_new (
    person_id TEXT NOT NULL REFERENCES people(id) ON DELETE CASCADE,
    year INTEGER NOT NULL,
    locale TEXT NOT NULL,
    kind TEXT NOT NULL CHECK (kind IN ('year', 'period', 'transit', 'month', 'week', 'day')),
    ref TEXT NOT NULL,
    engine_version INTEGER NOT NULL,
    model TEXT NOT NULL,
    content TEXT NOT NULL,
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (person_id, year, locale, kind, ref)
  );
  INSERT INTO readings_new (person_id, year, locale, kind, ref, engine_version, model, content, input_tokens, output_tokens, created_at)
    SELECT person_id, year, locale, CASE WHEN kind = 'year' AND ref LIKE '%-period-%' THEN 'period' ELSE kind END,
      ref, engine_version, model, content, input_tokens, output_tokens, created_at FROM readings;
  DROP TABLE readings;
  ALTER TABLE readings_new RENAME TO readings;
  `,
];

export type Db = Database.Database;

/** The schema version a database reaches once every migration has run. */
export const SCHEMA_VERSION = MIGRATIONS.length;

/** Opens a database and brings its schema up to date. ":memory:" gives a throwaway database for tests. */
export function openDb(path: string): Db {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  // IMMEDIATE takes the write lock before reading the version, so two servers opening the file at once
  // cannot both run the same migration
  db.transaction(() => {
    const current = db.pragma("user_version", { simple: true }) as number;
    // A database written by newer code must never be rolled back to an older version number
    if (current > MIGRATIONS.length) {
      throw new Error(`The database at ${path} uses schema version ${current}, newer than this code (${MIGRATIONS.length}). Update the app.`);
    }
    if (current === MIGRATIONS.length) return;
    MIGRATIONS.slice(current).forEach((sql) => db.exec(sql));
    db.pragma(`user_version = ${MIGRATIONS.length}`);
  }).immediate();
  return db;
}

let shared: Db | undefined;

/** The app's database, opened once per server process. */
export function db(): Db {
  shared ??= openDb(process.env.DATABASE_PATH || "./data/astrology.db");
  return shared;
}
