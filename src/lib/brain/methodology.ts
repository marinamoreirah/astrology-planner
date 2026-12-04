import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Locale } from "@/i18n/config";

/*
 * The system prompt for each reading language lives in docs/prompts/reading.<locale>.md, written entirely in
 * that language: methodology, voice rules, terms, date format and a reference reading. Writing it natively
 * keeps the model from thinking in one language and translating into another.
 */

const cache = new Map<Locale, string>();

/** The system prompt for readings written in `locale`. Stable across requests, so providers can cache it. */
export function systemPrompt(locale: Locale): string {
  if (!cache.has(locale)) {
    const file = readFileSync(join(process.cwd(), "docs", "prompts", `reading.${locale}.md`), "utf8");
    // Drop the file's title and the maintainer comment; the model only needs the instructions
    cache.set(locale, file.replace(/^# .*\n/, "").replace(/<!--[\s\S]*?-->\s*/, "").trim());
  }
  return cache.get(locale)!;
}
