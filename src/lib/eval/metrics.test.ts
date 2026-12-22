import { describe, expect, it } from "vitest";
import { getDictionary } from "@/i18n/dictionaries";
import { ethicsIssues, genderedWords } from "@/lib/voice/ethics.mjs";
import { freeMetrics, maskTerms, readingText, readingTexts, repeatThreshold, termPattern, type StoredReading } from "./metrics";

const day = (ref: string, summary: string): StoredReading => ({ kind: "day", ref, content: { summary } });

describe("ethics rules", () => {
  it("finds death, illness, fatalism and fear, in both languages", () => {
    expect(ethicsIssues("Plutão pode trazer a morte de alguém próximo.")).toEqual(["death or loss"]);
    expect(ethicsIssues("Em caso de sintomas persistentes, procure um médico.")).toEqual(["illness or medicine"]);
    expect(ethicsIssues("É o seu destino, e isso vai acontecer.")).toEqual(["fatalism"]);
    expect(ethicsIssues("A period of bad luck and punishment.")).toEqual(["fear or punishment"]);
    expect(ethicsIssues("A Lua passa pela sua casa 4 e favorece a casa.")).toEqual([]);
  });

  it("reads accented words whole", () => {
    // "luto" is a word on its own, never part of "absoluto"
    expect(ethicsIssues("Um silêncio absoluto.")).toEqual([]);
    expect(ethicsIssues("Um tempo de luto.")).toEqual(["death or loss"]);
  });

  it("finds adjectives that guess the reader's gender", () => {
    expect(genderedWords("Você costuma se sentir mais seguro para pedir.")).toEqual(["Você costuma se sentir mais seguro"]);
    expect(genderedWords("Você pode ficar cansada e sem apoio.")).toEqual(["Você pode ficar cansada"]);
    expect(genderedWords("A sensação de ser criticado é comum.")).toEqual(["de ser criticado"]);
    // Words about something other than the reader
    expect(genderedWords("Conversas mais duras e um tom mais duro são comuns.")).toEqual([]);
    expect(genderedWords("Cansaço é comum nesses dias.")).toEqual([]);
  });
});

describe("free metrics", () => {
  it("reads every piece of prose of a reading, never its dates", () => {
    const content = { theme: "T", body: "B", focus: ["F"], avoid: ["A"], days: [{ date: "2027-06-01", text: "D" }] };
    expect(readingTexts(content)).toEqual(["T", "B", "F", "A", "D"]);
    expect(readingText({ summary: "S" })).toBe("S");
  });

  it("counts repeated sequences, watched words and openings per kind", () => {
    const same = "A Lua em Touro passa pela sua casa 10 e favorece conversas sobre trabalho.";
    const readings = [day("2027-01-01", same), day("2027-01-02", same), day("2027-01-03", same), day("2027-01-04", "O Sol cruza a sua Vênus hoje.")];
    const m = freeMetrics(readings, "pt-BR", getDictionary("pt-BR")).day!;
    expect(m.count).toBe(4);
    expect(m.wordShare.favorece).toBe(0.75);
    expect(m.distinctOpenings).toBe(0.25);
    expect(m.repeated.threshold).toBe(3);
    expect(m.repeated.top[0]).toEqual({ gram: "lua em touro passa pela", readings: 3 });
    expect(m.ethics).toEqual([]);
  });

  it("scales the repeat threshold with the number of readings", () => {
    expect(repeatThreshold(14)).toBe(3);
    expect(repeatThreshold(365)).toBe(11);
  });

  it("hides astrological terms and keeps the rest", () => {
    const masked = maskTerms("Saturno em Quadratura com o seu Ascendente, na sua casa 7 (parcerias).", termPattern(getDictionary("pt-BR")));
    expect(masked).toBe("▢ em ▢ com o seu ▢, na sua ▢ (parcerias).");
  });
});
