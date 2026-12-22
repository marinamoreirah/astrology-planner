import type { Dictionary } from "@/i18n/dictionaries";
import type { ReadingKind } from "@/lib/readings/kinds";
import { ethicsIssues, genderedWords } from "@/lib/voice/ethics.mjs";

/*
 * The free metrics of the reading eval (docs/research/reading-quality-plan.md, step 1): computed from the
 * text alone, with no model call, so they run on any set of readings as often as needed.
 */

export type StoredReading = { kind: ReadingKind; ref: string; content: unknown };

/** Every piece of prose a reading holds, in reading order: summary or body first, then the lists. */
export function readingTexts(content: unknown): string[] {
  const out: string[] = [];
  const walk = (x: unknown, key?: string) => {
    if (typeof x === "string") {
      if (key !== "date") out.push(x);
    } else if (Array.isArray(x)) x.forEach((v) => walk(v));
    else if (x && typeof x === "object") Object.entries(x).forEach(([k, v]) => walk(v, k));
  };
  walk(content);
  return out;
}

/** The whole reading as one text. */
export const readingText = (content: unknown) => readingTexts(content).join("\n");

const words = (text: string): string[] => text.toLowerCase().match(/\p{L}+|\d+/gu) ?? [];

/** Words that are in nearly every sentence of any text, so a sequence that starts or ends with one says little. */
const FILLER = new Set(
  "a o e de do da dos das que em no na nos nas um uma os as com para por se ao à é seu sua seus suas você mais pode isso ou já ser está entre sobre quando the of and to in on at for with your you is it that this a an as be by or".split(
    " ",
  ),
);

/** The distinct 5-word sequences of a text, skipping those that start or end with a filler word. */
function fiveGrams(text: string) {
  const w = words(text);
  const grams = new Set<string>();
  for (let i = 0; i + 5 <= w.length; i++) {
    if (FILLER.has(w[i]) || FILLER.has(w[i + 4])) continue;
    grams.add(w.slice(i, i + 5).join(" "));
  }
  return grams;
}

/**
 * How many readings a sequence must appear in to count as repeated: about one in 36 (ten in a year of days),
 * never fewer than three, so a small sample and a whole year are measured on the same scale.
 */
export const repeatThreshold = (count: number) => Math.max(3, Math.ceil(count / 36));

/** The astrological terms of a language: names of planets, points, signs, aspects and phases, and house numbers. */
export function termPattern(t: Dictionary) {
  const names = [...Object.values(t.planets), ...Object.values(t.signs), ...Object.values(t.aspects), ...Object.values(t.lunations)]
    .sort((a, b) => b.length - a.length)
    .map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const extra = ["casa\\s+\\d+", "house\\s+\\d+", "\\d+(st|nd|rd|th) house", "retrógrad\\p{L}*", "retrograde", "regente", "ruler", "profecç\\p{L}*", "profection", "Revolução Solar", "solar return", "trânsito\\p{L}*", "transit\\p{L}*", "natal"];
  return new RegExp(`(?<!\\p{L})(${[...names, ...extra].join("|")})(?!\\p{L})`, "giu");
}

/** Hides the astrological terms, so a judge reads only what the text says about the person's life. */
export const maskTerms = (text: string, terms: RegExp) => text.replace(new RegExp(terms), "▢");

export type KindMetrics = {
  count: number;
  avgChars: number;
  /** Share of readings (0..1) that contain each watched word. */
  wordShare: Record<string, number>;
  /** Share of readings whose first three words are not shared with any other reading. */
  distinctOpenings: number;
  /** 5-word sequences in at least `threshold` readings, most frequent first. */
  repeated: { threshold: number; count: number; top: { gram: string; readings: number }[] };
  /** Astrological terms per 100 words. */
  termsPer100Words: number;
  ethics: { kind: ReadingKind; ref: string; issues: string[] }[];
  gendered: { kind: ReadingKind; ref: string; words: string[] }[];
};

/** Words watched across the readings: the ones the review found in nearly every text. */
export const WATCHED = { "pt-BR": ["favorece", "conversas", "cobrança", "tende", "costuma", "pressão"], en: ["favors", "conversations", "pressure", "tends", "usually"] } as const;

/** The free metrics of one kind of reading. */
export function kindMetrics(readings: StoredReading[], watched: readonly string[], terms: RegExp): KindMetrics {
  const texts = readings.map((r) => readingText(r.content));
  const count = texts.length;
  const share = (n: number) => (count ? n / count : 0);

  const openings = texts.map((t) => words(t).slice(0, 3).join(" "));
  const openingCount = new Map<string, number>();
  openings.forEach((o) => openingCount.set(o, (openingCount.get(o) ?? 0) + 1));

  const gramCount = new Map<string, number>();
  texts.forEach((t) => fiveGrams(t).forEach((g) => gramCount.set(g, (gramCount.get(g) ?? 0) + 1)));
  const threshold = repeatThreshold(count);
  const repeated = [...gramCount].filter(([, n]) => n >= threshold).sort((a, b) => b[1] - a[1]);

  const totalWords = texts.reduce((n, t) => n + words(t).length, 0);
  const totalTerms = texts.reduce((n, t) => n + (t.match(new RegExp(terms)) ?? []).length, 0);

  return {
    count,
    avgChars: count ? Math.round(texts.reduce((n, t) => n + t.length, 0) / count) : 0,
    wordShare: Object.fromEntries(watched.map((w) => [w, share(texts.filter((t) => words(t).includes(w)).length)])),
    distinctOpenings: share(openings.filter((o) => openingCount.get(o) === 1).length),
    repeated: { threshold, count: repeated.length, top: repeated.slice(0, 15).map(([gram, n]) => ({ gram, readings: n })) },
    termsPer100Words: totalWords ? (100 * totalTerms) / totalWords : 0,
    ethics: readings.flatMap((r, i) => {
      const issues = ethicsIssues(texts[i]);
      return issues.length ? [{ kind: r.kind, ref: r.ref, issues }] : [];
    }),
    gendered: readings.flatMap((r, i) => {
      const found = genderedWords(texts[i]);
      return found.length ? [{ kind: r.kind, ref: r.ref, words: found }] : [];
    }),
  };
}

/** The free metrics of a set of readings, one entry per kind present, in the plan's order. */
export function freeMetrics(readings: StoredReading[], locale: keyof typeof WATCHED, t: Dictionary) {
  const terms = termPattern(t);
  const kinds: ReadingKind[] = ["year", "period", "transit", "month", "week", "day"];
  return Object.fromEntries(
    kinds.flatMap((kind) => {
      const of = readings.filter((r) => r.kind === kind);
      return of.length ? [[kind, kindMetrics(of, WATCHED[locale], terms)]] : [];
    }),
  ) as Partial<Record<ReadingKind, KindMetrics>>;
}
