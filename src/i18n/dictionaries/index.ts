import type { Locale } from "../config";
import { en, type Dictionary } from "./en";
import { ptBR } from "./pt-BR";

const DICTIONARIES: Record<Locale, Dictionary> = { en, "pt-BR": ptBR };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export type { Dictionary };
