#!/usr/bin/env node
// Checks that a local install is ready to run. Prints status only: it never prints secret values.
// Usage: npm run doctor        Exit code 0 = ready to run, 1 = something must be fixed.
import { existsSync, readFileSync } from "node:fs";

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

/* Environment */
const env = {};
if (existsSync(".env.local")) {
  for (const line of readFileSync(".env.local", "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2];
  }
  ok(".env.local found");
} else {
  fail(".env.local missing", "Run: npm run setup");
}

if (env.NEXT_PUBLIC_DEFAULT_LOCALE) {
  if (["en", "pt-BR"].includes(env.NEXT_PUBLIC_DEFAULT_LOCALE)) ok(`Default language: ${env.NEXT_PUBLIC_DEFAULT_LOCALE}`);
  else fail(`Unknown language "${env.NEXT_PUBLIC_DEFAULT_LOCALE}"`, 'Set NEXT_PUBLIC_DEFAULT_LOCALE to "en" or "pt-BR".');
}

const provider = env.LLM_PROVIDER;
const keyVar = { anthropic: "ANTHROPIC_API_KEY", openai: "OPENAI_API_KEY" }[provider];
if (!provider) warn("No LLM provider set in .env.local", "Pick one in the app (Settings), or run: npm run setup");
else if (!keyVar) fail(`Unknown LLM provider "${provider}"`, 'Set LLM_PROVIDER to "anthropic" or "openai".');
else {
  ok(`LLM provider: ${provider}`);
  const key = env[keyVar] ?? "";
  const looksRight = provider === "anthropic" ? key.startsWith("sk-ant-") : key.startsWith("sk-");
  if (!key) warn(`${keyVar} is empty`, `Add your key to .env.local (needed from milestone 3).`);
  else if (!looksRight) warn(`${keyVar} is set but has an unexpected format`, "Double-check you pasted the full key.");
  else ok(`${keyVar} is set`);
  // Keep in sync with PROVIDERS in src/lib/brain/models.ts. A model picked in the app's Settings wins over these
  if (env.LLM_MODEL) ok(`Model: ${env.LLM_MODEL}`);
  else if (provider === "anthropic") ok("Model: claude-opus-5-5 (default)");
  else warn("No model set for OpenAI in .env.local", "Pick one in the app (Settings), or set LLM_MODEL in .env.local.");
}

/* Local database driver (milestone 1) */
try {
  await import("better-sqlite3");
  ok("SQLite driver available (better-sqlite3)");
} catch {
  fail("The SQLite driver (better-sqlite3) could not load", "Run: npm install (it rebuilds the driver for your Node version).");
}

/* Report */
console.log("\nAstrology Planner · doctor\n");
for (const [icon, msg, fix] of results) console.log(`${icon} ${msg}${fix ? `\n    → ${fix}` : ""}`);
const failed = results.some(([icon]) => icon === "✗");
console.log(failed ? "\nSome checks failed. Fix them and run `npm run doctor` again.\n" : "\nReady. Run `npm run dev` and open http://localhost:3000\n");
process.exit(failed ? 1 : 0);
