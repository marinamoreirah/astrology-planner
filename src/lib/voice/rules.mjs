// The banned writing patterns from docs/voice.md, shared by `npm run voice` (scripts/voice-check.mjs)
// and the check that runs on every generated reading (src/lib/brain).

/** @type {[RegExp, string][]} */
export const RULES = [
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
  [/(?<!\p{L})(cansada|pronta|sozinh[oa]|preocupad[oa]|julgad[oa]|vist[oa]|atent[oa]|si mesm[oa]|chamada\(o\)|chamado\(a\))(?!\p{L})/iu, "assumes the reader's gender"],
  [/(?<!\p{L})a passagem de \p{L}+ é(?!\p{L})/iu, "distant reference (restate the context)"],
  // Both languages
  [/\p{L}[^"\n]{3,}!/u, "exclamation mark"],
  [/\p{Extended_Pictographic}/u, "emoji"],
  [/\s—\s/, "em dash in the middle of a sentence"],
];

/**
 * Labels of the banned patterns found in a piece of prose.
 * @param {string} text
 * @returns {string[]}
 */
export function voiceIssues(text) {
  return RULES.filter(([re]) => re.test(text)).map(([, label]) => label);
}
