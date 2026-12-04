#!/usr/bin/env node
// Scans user-facing strings for the banned writing patterns listed in docs/voice.md (English and Portuguese).
// Usage: node scripts/voice-check.mjs [files...]   (default: sample copy, dictionaries, pages and components)
// Add "voice-ignore" anywhere on a line to skip it (for text that quotes the patterns on purpose).
import { globSync, readFileSync } from "node:fs";
import { voiceIssues } from "../src/lib/voice/rules.mjs";

const DEFAULT_GLOBS = ["src/lib/mock/**/*.ts", "src/lib/glossary/terms.*.ts", "src/i18n/dictionaries/*.ts", "src/app/**/*.{ts,tsx}", "src/components/**/*.tsx"];

const files = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_GLOBS.flatMap((g) => globSync(g));


// Only look inside strings: double quotes, template literals and plain JSX text between > and <
const STRING = /"([^"\\\n]{12,})"|`([^`]{12,})`|>([^<>{}\n]{12,})</g;
// A string counts as prose if it has at least three words
const PROSE = /\p{L}+\s+\p{L}+\s+\p{L}+/u;

let problems = 0;
for (const f of files) {
  const lines = readFileSync(f, "utf8").split("\n");
  lines.forEach((line, i) => {
    if (line.includes("voice-ignore")) return;
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return; // comments
    // Transit and section titles never carry a catchy subtitle after a colon
    const title = line.match(/\btitle[=:]\s*"([^"]+:\s[^"]+)"/);
    if (title) {
      problems++;
      console.log(`${f}:${i + 1}  [title with a catchy subtitle]  ${title[1]}`);
    }
    for (const m of line.matchAll(STRING)) {
      const text = m[1] ?? m[2] ?? m[3];
      if (!PROSE.test(text) || /className|\bvar\(|https?:/.test(text)) continue;
      for (const label of voiceIssues(text)) {
        problems++;
        console.log(`${f}:${i + 1}  [${label}]  ${text.trim().slice(0, 110)}`);
      }
    }
  });
}
console.log(problems ? `\n${problems} issue(s) found.` : "No banned patterns found.");
process.exit(problems ? 1 : 0);
