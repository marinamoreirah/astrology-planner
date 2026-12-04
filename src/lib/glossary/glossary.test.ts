import { describe, expect, it } from "vitest";
import { LOCALES } from "@/i18n/config";
import { fold, GLOSSARY_CATEGORIES, glossaryText, TERMS, termsIn, type TermId } from ".";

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
