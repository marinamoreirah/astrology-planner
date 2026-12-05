import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/config";
import { fold, GLOSSARY_CATEGORIES, glossaryText, TERMS, termsIn, type TermId } from ".";
import { termFinder } from "./highlight";

const ids = Object.keys(TERMS) as TermId[];

describe("glossary", () => {
  it("files every term under one listed category", () => {
    expect(GLOSSARY_CATEGORIES.flatMap(termsIn).sort()).toEqual([...ids].sort());
  });

  it.each(LOCALES)("gives each term a name, a short line and a longer explanation in %s", (locale) => {
    const text = glossaryText(locale);
    for (const id of ids) {
      const term = text.terms[id];
      expect(term.name, id).not.toBe("");
      // The tooltip holds one sentence, the page two to four
      expect(term.short.split(". ").length, id).toBe(1);
      expect(term.long.length, id).toBeGreaterThan(term.short.length);
    }
  });

  it.each(LOCALES)("never lets two terms claim the same word in %s, so a highlighted word has one meaning", (locale) => {
    const owner = new Map<string, TermId>();
    for (const id of ids) {
      for (const form of glossaryText(locale).terms[id].forms) {
        expect(owner.get(fold(form)), `"${form}" in ${id} and ${owner.get(fold(form))}`).toBeUndefined();
        owner.set(fold(form), id);
      }
    }
  });

  it("searches without case or accents", () => {
    expect(fold("Trígono")).toBe(fold("TRIGONO"));
  });
});

describe("finding terms in a reading", () => {
  const find = termFinder(glossaryText("pt-BR"));
  const terms = (s: string) => find(s).flatMap((p) => (typeof p === "string" ? [] : [`${p.term}:${p.text}`]));

  it("marks each term once, keeping the reading's own spelling", () => {
    expect(terms("Saturno em Quadratura com o seu Sol; a quadratura volta em março.")).toEqual(["square:Quadratura"]);
    expect(find("Um trígono leve.").map((p) => (typeof p === "string" ? p : p.text)).join("")).toBe("Um trígono leve.");
  });

  it("prefers the longest form and respects word edges", () => {
    expect(terms("Vênus, regente do ano, toca a casa 10.")).toEqual(["lordOfTheYear:regente do ano", "house10:casa 10"]);
    expect(terms("A casa 1 e a casa 12.")).toEqual(["house1:casa 1", "house12:casa 12"]);
    expect(terms("Um casamento em casa, com o seu Sol.")).toEqual([]);
  });

  it("finds inflected forms and multiword terms", () => {
    expect(terms("Mercúrio retrógrado na Lua Nova em Áries.")).toEqual(["retrograde:retrógrado", "newMoon:Lua Nova"]);
  });

  it("finds a house by number or by ordinal in English", () => {
    const en = termFinder(glossaryText("en"));
    const ids = (s: string) => en(s).flatMap((p) => (typeof p === "string" ? [] : [p.term]));
    expect(ids("Saturn in your 10th house, then house 4.")).toEqual(["house10", "house4"]);
  });
});
