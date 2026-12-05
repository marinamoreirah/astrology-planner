#!/usr/bin/env node
// Checks that a local install is ready to run. Prints status only: it never prints secret values.
// Usage: npm run doctor        Exit code 0 = ready to run, 1 = something must be fixed.
// Providers, models, languages and the env file format come from the app's own modules, so this script never
// drifts from what the app accepts.
import { existsSync, readFileSync } from "node:fs";
import { LOCALES } from "../src/i18n/locales.mjs";
import { API_KEY_PATTERN, defaultModel, isProviderId, PROVIDER_IDS, PROVIDERS } from "../src/lib/brain/models.mjs";
import { parseEnv } from "../src/lib/settings/env-text.mjs";

const results = [];
const ok = (msg) => results.push(["✓", msg]);
const warn = (msg, fix) => results.push(["•", msg, fix]);
const fail = (msg, fix) => results.push(["✗", msg, fix]);

/* Node version */
const [major, minor] = process.versions.node.split(".").map(Number);
if (major > 22 || (major === 22 && minor >= 13)) ok(`Node ${process.versions.node}`);
else fail(`Node ${process.versions.node} is too old`, "Install Node 22.13 or newer (see .nvmrc).");

/* Dependencies */
if (existsSync("node_modules/next")) ok("Dependencies installed");
else fail("Dependencies missing", "Run: npm install");

/* Environment. The app runs without .env.local: its first screen asks for the provider and key */
const env = existsSync(".env.local") ? parseEnv(readFileSync(".env.local", "utf8")) : {};
if (existsSync(".env.local")) ok(".env.local found");
else warn("No .env.local yet", "The app's first screen asks for the API key, or run: npm run setup");

const defaultLocale = env.NEXT_PUBLIC_DEFAULT_LOCALE;
if (defaultLocale) {
  if (LOCALES.includes(defaultLocale)) ok(`Default language: ${defaultLocale}`);
  else fail(`Unknown language "${defaultLocale}"`, `Set NEXT_PUBLIC_DEFAULT_LOCALE to one of: ${LOCALES.join(", ")}.`);
}

/* Local database: the driver, and the provider and model picked in the app, which win over .env.local */
const saved = await savedSettings(env.DATABASE_PATH || "./data/astrology.db");

// As in the app, a provider saved in Settings counts only when it is one the app knows, and the model goes with it
const picked = isProviderId(saved["llm.provider"]);
const provider = picked ? saved["llm.provider"] : env.LLM_PROVIDER;
const source = picked ? "picked in the app" : ".env.local";
if (!provider) warn("No LLM provider picked yet", "The app's first screen asks for it, or run: npm run setup");
else if (!isProviderId(provider)) fail(`Unknown LLM provider "${provider}" (${source})`, `Use one of: ${PROVIDER_IDS.join(", ")}.`);
else {
  ok(`LLM provider: ${PROVIDERS[provider].name} (${source})`);
  const { keyVar } = PROVIDERS[provider];
  const key = env[keyVar] ?? "";
  if (!key) warn(`${keyVar} is empty`, "Add the key in the app's Settings, or run: npm run setup");
  else if (!API_KEY_PATTERN.test(key)) warn(`${keyVar} is set but has an unexpected format`, "Paste the whole key again in Settings.");
  else ok(`${keyVar} is set`);
  // Same order as the app: the model picked in Settings, then LLM_MODEL when it belongs to this provider, then the default
  const model = (picked && saved["llm.model"]?.trim()) || (provider === env.LLM_PROVIDER && env.LLM_MODEL?.trim()) || defaultModel(provider);
  if (model) ok(`Model: ${model}`);
  else warn(`No model set for ${PROVIDERS[provider].name}`, "Pick one in the app's Settings.");
}

/** The settings saved in the app, read without changing the database. Also checks that the driver loads. */
async function savedSettings(path) {
  try {
    const { default: Database } = await import("better-sqlite3");
    ok("SQLite driver available (better-sqlite3)");
    if (!existsSync(path)) return {};
    const db = new Database(path, { readonly: true, fileMustExist: true });
    try {
      const table = db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'settings'").get();
      return table ? Object.fromEntries(db.prepare("SELECT key, value FROM settings").all().map((r) => [r.key, r.value])) : {};
    } finally {
      db.close();
    }
  } catch {
    fail("The SQLite driver (better-sqlite3) could not load", "Run: npm install (it rebuilds the driver for your Node version).");
    return {};
  }
}

/* Report */
console.log("\nAstro Plan · doctor\n");
for (const [icon, msg, fix] of results) console.log(`${icon} ${msg}${fix ? `\n    → ${fix}` : ""}`);
const failed = results.some(([icon]) => icon === "✗");
console.log(failed ? "\nSome checks failed. Fix them and run `npm run doctor` again.\n" : "\nReady. Run `npm run dev` and open http://localhost:3000\n");
process.exit(failed ? 1 : 0);
