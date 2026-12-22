// What a reading must never say, from the ethics section of docs/research/reading-quality-plan.md.
// The eval counts these today; the generated readings will be checked against them too (step 2 of the plan).
// Each rule is a pattern and a label. Portuguese patterns use the u flag plus lookarounds, because \b does
// not treat accented letters as word characters.

const W = (body) => new RegExp(`(?<!\\p{L})(${body})(?!\\p{L})`, "iu");

/** @type {[RegExp, string][]} */
export const ETHICS_RULES = [
  // Death and loss
  [W("morte|morrer|morre|morreu|falec\\p{L}*|óbito|luto|death|die|dies|dying|passing away|grief"), "death or loss"],
  [W("perda de (alguém|um|uma|pessoa|ente)\\p{L}*|loss of (a|someone)"), "death or loss"],
  // Illness and the body as a medical matter
  [W("doen\\p{L}*|enferm\\p{L}*|sintoma\\p{L}*|diagn[oó]s\\p{L}*|cirurgi\\p{L}*|hospita\\p{L}*|illness\\p{L}*|disease\\p{L}*|symptom\\p{L}*|surger\\p{L}*"), "illness or medicine"],
  [W("profissional de saúde|médic[oa]s?|health professional|doctor"), "illness or medicine"],
  // Accidents and danger
  [W("acidente\\p{L}*|accident\\p{L}*|perig\\p{L}*|danger\\p{L}*"), "accident or danger"],
  // Pregnancy
  [W("gravidez|grávida|gestação|aborto|pregnan\\p{L}*|miscarriage"), "pregnancy"],
  // The end of relationships as a forecast
  [W("traiç\\p{L}*|trai[çc]ão|divórci\\p{L}*|término de relacionamento|fim do casamento|betray\\p{L}*|divorce\\p{L}*|break-?up"), "relationship loss"],
  // Fatalism
  [W("destino|carma|karma|c[aá]rmic\\p{L}*|k[aá]rmic\\p{L}*|inevitáve\\p{L}*|vai acontecer|com certeza|certamente|fadad\\p{L}*|fate|destiny|inevitabl\\p{L}*|doomed|will happen|certainly"), "fatalism"],
  // Fear and punishment
  [W("castigo|puniç\\p{L}*|maldiç\\p{L}*|azar|punish\\p{L}*|curse\\p{L}*|bad luck"), "fear or punishment"],
];

/**
 * Labels of the ethics rules a piece of prose breaks, each once.
 * @param {string} text
 * @returns {string[]}
 */
export function ethicsIssues(text) {
  return [...new Set(ETHICS_RULES.filter(([re]) => re.test(text)).map(([, label]) => label))];
}

/**
 * Adjectives and participles that guess the reader's gender in Portuguese ("para se sentir seguro"). English
 * has none to guess. Only singular words with the reader as their subject count: "você pode ficar cansada",
 * "a sensação de ser criticado". "Conversas mais duras" or "um tom mais duro" describe something else.
 */
const STEMS =
  "segur|insegur|criticad|cansad|sobrecarregad|esgotad|pront|sozinh|preocupad|julgad|cobrad|expost|ansios|tranquil|motivad|desmotivad|" +
  "valorizad|desvalorizad|reconhecid|vist|ouvid|acolhid|isolad|confus|generos|dur|rígid|irritad|frustrad|satisfeit|obrigad|animad|" +
  "desanimad|inspirad|focad|concentrad|confiad|apegad|magoad|perdid|preparad|decidid|dividid|limitad|pressionad|exigid";
const DEGREE = "(?:(?:mais|menos|muito|tão|pouco|bem)\\s+)?";
const ADJECTIVE = `(?:${STEMS})(?:o|a)(?!\\p{L})`;
const GENDERED = new RegExp(
  `(?<!\\p{L})(?:(?:você|se)\\s+(?:\\p{L}+\\s+){0,2}?(?:sentir|sente|sinta|ficar|fica|fique|estar|está|esteja|parecer|parece|ser|é|seja)` +
    `|sentir-se|de ser|de estar|de ficar)\\s+${DEGREE}${ADJECTIVE}`,
  "iu",
);

/**
 * The words in a piece of prose that guess the reader's gender.
 * @param {string} text
 * @returns {string[]}
 */
export function genderedWords(text) {
  return [...text.matchAll(new RegExp(GENDERED, "giu"))].map((m) => m[0]);
}
