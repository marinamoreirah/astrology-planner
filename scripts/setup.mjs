#!/usr/bin/env node
// Creates or updates .env.local for a local install.
//
// Interactive (recommended for people):   npm run setup
// Non-interactive (for coding agents):     npm run setup -- --locale pt-BR --provider anthropic --yes
//
// The API key is NEVER accepted as a command-line flag, so it does not end up in shell history or agent
// transcripts. In non-interactive mode the key is read from the environment variable of the chosen provider
// (ANTHROPIC_API_KEY or OPENAI_API_KEY) if present; otherwise the person adds it to .env.local by hand.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createInterface } from "node:readline";

const ENV_FILE = ".env.local";
const LOCALES = ["en", "pt-BR"];
const PROVIDERS = { anthropic: "ANTHROPIC_API_KEY", openai: "OPENAI_API_KEY" };

/* ---------------- args ---------------- */

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const nonInteractive = args.includes("--yes") || !process.stdin.isTTY;
if (args.some((a) => /^--(key|api-key|anthropic-api-key|openai-api-key)/.test(a))) {
  console.error("✗ For safety, API keys are not accepted as flags. Run `npm run setup` in your own terminal, or edit .env.local.");
  process.exit(1);
}

/* ---------------- env file helpers ---------------- */

function readEnv() {
  const env = {};
  const source = existsSync(ENV_FILE) ? ENV_FILE : existsSync(".env.example") ? ".env.example" : null;
  if (!source) return env;
  for (const line of readFileSync(source, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m) env[m[1]] = m[2];
  }
  return env;
}

function writeEnv(env) {
  const lines = [
    "# Created by `npm run setup`. Git-ignored. Never commit real keys.",
    "",
    `NEXT_PUBLIC_DEFAULT_LOCALE=${env.NEXT_PUBLIC_DEFAULT_LOCALE}`,
    `LLM_PROVIDER=${env.LLM_PROVIDER}`,
    `ANTHROPIC_API_KEY=${env.ANTHROPIC_API_KEY ?? ""}`,
    `OPENAI_API_KEY=${env.OPENAI_API_KEY ?? ""}`,
    `LLM_MODEL=${env.LLM_MODEL ?? ""}`,
    `DATABASE_PATH=${env.DATABASE_PATH || "./data/astrology.db"}`,
    "",
  ];
  writeFileSync(ENV_FILE, lines.join("\n"), { mode: 0o600 });
}

/* ---------------- prompts ---------------- */

const rl = nonInteractive ? null : createInterface({ input: process.stdin, output: process.stdout, terminal: true });

function ask(question, fallback) {
  if (!rl) return Promise.resolve(fallback);
  return new Promise((resolve) => rl.question(`${question}${fallback ? ` (${fallback})` : ""}: `, (a) => resolve(a.trim() || fallback)));
}

/** Reads a secret without echoing it to the terminal. */
function askSecret(question) {
  if (!rl) return Promise.resolve("");
  return new Promise((resolve) => {
    const write = rl._writeToOutput.bind(rl);
    rl._writeToOutput = (s) => (s.includes(question) ? write(s) : write(""));
    rl.question(`${question}: `, (a) => {
      rl._writeToOutput = write;
      process.stdout.write("\n");
      resolve(a.trim());
    });
  });
}

/* ---------------- main ---------------- */

const env = readEnv();
console.log("\nAstrology Planner · local setup\n");

let locale = flag("locale") ?? (await ask(`Interface language [${LOCALES.join(" / ")}]`, env.NEXT_PUBLIC_DEFAULT_LOCALE || "en"));
if (!LOCALES.includes(locale)) {
  console.error(`✗ Unknown language "${locale}". Use one of: ${LOCALES.join(", ")}.`);
  process.exit(1);
}

let provider = flag("provider") ?? (await ask(`LLM provider [${Object.keys(PROVIDERS).join(" / ")}]`, env.LLM_PROVIDER || "anthropic"));
if (!PROVIDERS[provider]) {
  console.error(`✗ Unknown provider "${provider}". Use one of: ${Object.keys(PROVIDERS).join(", ")}.`);
  process.exit(1);
}

const keyVar = PROVIDERS[provider];
let key = env[keyVar] ?? "";
if (nonInteractive) {
  if (process.env[keyVar]) key = process.env[keyVar];
} else {
  const hint = key ? "press Enter to keep the current key" : "input is hidden";
  const typed = await askSecret(`${keyVar} (${hint})`);
  if (typed) key = typed;
}

rl?.close();

writeEnv({ ...env, NEXT_PUBLIC_DEFAULT_LOCALE: locale, LLM_PROVIDER: provider, [keyVar]: key });
mkdirSync("data", { recursive: true });

console.log(`\n✓ Wrote ${ENV_FILE} (language: ${locale}, provider: ${provider})`);
console.log(key ? `✓ ${keyVar} is set` : `• ${keyVar} is empty. Add it to ${ENV_FILE} before using interpretations (milestone 3).`);
console.log("✓ Created ./data for the local database\n");
console.log("Next: npm run doctor   then   npm run dev   and open http://localhost:3000\n");
