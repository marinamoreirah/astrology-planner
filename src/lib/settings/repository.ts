import "server-only";
import { isLocale, type Locale } from "@/i18n/config";
import type { Db } from "@/lib/db";
import { isProviderId } from "@/lib/brain/models.mjs";
import type { LlmChoice } from "@/lib/brain/provider";

/*
 * Choices made in the app, kept as key and value rows: the language, the provider and model that write the readings, and the
 * prices the usage view multiplies the token counts by. The API key is never stored here; it stays in .env.local.
 */

/** Prices per million tokens, in the person's own currency, as their provider bills them. */
export type Prices = { input: number; output: number };

const read = (db: Db, key: string) =>
  (db.prepare("SELECT value FROM settings WHERE key = ?").get(key) as { value: string } | undefined)?.value;

const write = (db: Db, values: Record<string, string>) => {
  const upsert = db.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value");
  db.transaction(() => Object.entries(values).forEach(([k, v]) => upsert.run(k, v)))();
};

/** The language picked on the first run or in Settings, or null until one is picked. */
export function appLocale(db: Db): Locale | null {
  const value = read(db, "locale");
  return value && isLocale(value) ? value : null;
}

export function saveAppLocale(db: Db, locale: Locale) {
  write(db, { locale });
}

/** The provider and model picked in Settings; empty until the person picks them. */
export function llmChoice(db: Db): LlmChoice {
  const provider = read(db, "llm.provider");
  return isProviderId(provider) ? { provider, model: read(db, "llm.model") } : {};
}

export function saveLlmChoice(db: Db, choice: Required<LlmChoice>) {
  write(db, { "llm.provider": choice.provider, "llm.model": choice.model });
}

/** The prices typed in Settings, or null until both are set. */
export function prices(db: Db): Prices | null {
  const input = read(db, "prices.input");
  const output = read(db, "prices.output");
  return input && output ? { input: Number(input), output: Number(output) } : null;
}

export function savePrices(db: Db, value: Prices | null) {
  if (!value) db.prepare("DELETE FROM settings WHERE key LIKE 'prices.%'").run();
  else write(db, { "prices.input": String(value.input), "prices.output": String(value.output) });
}

/** Every person, plan, reading, choice and usage row, gone for good. The keys in .env.local are cleared by the action. */
export function deleteEverything(db: Db) {
  // Plans and readings go with their people (ON DELETE CASCADE)
  db.transaction(() => db.exec("DELETE FROM people; DELETE FROM settings; DELETE FROM usage;"))();
  // Nothing deleted may stay readable on disk. The deletes sit in the write-ahead log until a checkpoint copies
  // them into the database file; VACUUM then rebuilds that file without the freed pages, and the last checkpoint
  // empties the log VACUUM wrote through.
  db.pragma("wal_checkpoint(TRUNCATE)");
  db.exec("VACUUM");
  db.pragma("wal_checkpoint(TRUNCATE)");
}
