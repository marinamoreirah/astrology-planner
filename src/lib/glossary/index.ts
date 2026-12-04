import type { Locale } from "@/i18n/config";
import { TERMS, type GlossaryCategory, type GlossaryText, type TermId } from "./terms";
import { glossaryEn } from "./terms.en";
import { glossaryPtBR } from "./terms.pt-BR";

export { GLOSSARY_CATEGORIES, TERMS, type GlossaryCategory, type GlossaryText, type TermId } from "./terms";

const TEXT: Record<Locale, GlossaryText> = { en: glossaryEn, "pt-BR": glossaryPtBR };

export const glossaryText = (locale: Locale) => TEXT[locale];

/** The term ids of a category, in the order the glossary lists them. */
export const termsIn = (category: GlossaryCategory) => (Object.keys(TERMS) as TermId[]).filter((id) => TERMS[id].category === category);

/** Lowercase without accents, so a search for "trigono" finds "Trígono". */
export const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
