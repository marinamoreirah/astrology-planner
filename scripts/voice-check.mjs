#!/usr/bin/env node
// Scans user-facing strings for the banned writing patterns listed in docs/voice.md (English and Portuguese).
// Usage: node scripts/voice-check.mjs [files...]   (default: sample copy, dictionaries, pages and components)
// Add "voice-ignore" anywhere on a line to skip it (for text that quotes the patterns on purpose).
import { globSync, readFileSync } from "node:fs";

const DEFAULT_GLOBS = ["src/lib/mock/**/*.ts", "src/i18n/dictionaries/*.ts", "src/app/**/*.{ts,tsx}", "src/components/**/*.tsx"];

const files = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT_GLOBS.flatMap((g) => globSync(g));

const RULES = [
  // English
  [/\b(it'?s|this is|that'?s) not [^.;"]{1,50}?, (it'?s|but)\b/i, "corrective framing (it's not X, it's Y)"],
  [/\bnot [^.;",]{1,40}?, but\b/i, "corrective framing (not X, but Y)"],
  [/\bless [a-z]+, more\b/i, "corrective framing (less X, more Y)"],
  [/\b(journey|unlock\w*|embrace\w*|invitation to|dive into|game[- ]changer)\b/i, "cliché"],
  // Portuguese (the u flag plus lookarounds, because \b does not treat accented letters as word characters)
  [/(?<!\p{L})não (é|são|era|foi) [^.;"]{1,50}?, (é|são|mas)(?!\p{L})/iu, "corrective framing (não é X, é Y)"],
  [/(?<!\p{L})não [^.;"]{1,40}?, mas(?!\p{L})/iu, "corrective framing (não X, mas Y)"],
  [/(?<!\p{L})menos \p{L}+, mais(?!\p{L})/iu, "corrective framing (menos X, mais Y)"],
  [/, não (um|uma|o|a|de|em)(?!\p{L})/iu, "corrective framing (X, não Y)"],
  [/(?<!\p{L})(convite para|jornada|potencializ\p{L}*|desbloque\p{L}*)/iu, "cliché"],
  [/(?<!\p{L})(cansada|pronta|vista|chamada\(o\)|chamado\(a\))(?!\p{L})/iu, "assumes the reader's gender"],
  [/(?<!\p{L})a passagem de \p{L}+ é(?!\p{L})/iu, "distant reference (restate the context)"],
  // Both languages
  [/\p{L}[^"\n]{3,}!/u, "exclamation mark"],
  [/\p{Extended_Pictographic}/u, "emoji"],
  [/\s—\s/, "em dash in the middle of a sentence"],
];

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
      for (const [re, label] of RULES) {
        if (re.test(text)) {
          problems++;
          console.log(`${f}:${i + 1}  [${label}]  ${text.trim().slice(0, 110)}`);
        }
      }
    }
  });
}
console.log(problems ? `\n${problems} issue(s) found.` : "No banned patterns found.");
process.exit(problems ? 1 : 0);
