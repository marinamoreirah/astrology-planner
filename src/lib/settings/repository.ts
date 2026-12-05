import "server-only";
import type { Db } from "@/lib/db";
import { isProviderId } from "@/lib/brain/models";
import type { LlmChoice } from "@/lib/brain/provider";

/*
 * Choices made in the app, kept as key and value rows: the provider and model that write the readings, and the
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

/** Every person, plan, reading, choice and usage row, gone for good. The .env.local file and its key are left alone. */
export function deleteEverything(db: Db) {
  // Plans and readings go with their people (ON DELETE CASCADE)
  db.transaction(() => db.exec("DELETE FROM people; DELETE FROM settings; DELETE FROM usage;"))();
  // Rewrites the file without the freed pages, so nothing deleted can be read back from it
  db.exec("VACUUM");
}
