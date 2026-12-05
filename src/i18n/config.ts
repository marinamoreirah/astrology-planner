import { LOCALES } from "./locales.mjs";

export { LOCALES };

/** The cookie that remembers the language picked in the app, so "/" opens in it. */
export const LOCALE_COOKIE = "locale";
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Default UI language, set by `npm run setup` (NEXT_PUBLIC_DEFAULT_LOCALE). */
export const DEFAULT_LOCALE: Locale = (() => {
  const fromEnv = process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "en";
  return isLocale(fromEnv) ? fromEnv : "en";
})();

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  "pt-BR": "Português",
};

/** Short labels for narrow screens. */
export const LOCALE_SHORT_NAMES: Record<Locale, string> = {
  en: "EN",
  "pt-BR": "PT",
};
