import { cn } from "@/lib/cn";
import { chooseLanguage } from "@/lib/settings/actions";
import { segmentedGroup, segmentedItem } from "./segmented";
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT_NAMES, type Locale } from "@/i18n/config";

/**
 * The app's language, one button per supported language. Choosing saves it for every screen and every reading
 * written from then on, and reopens `path` (the route after the locale, e.g. "/settings") in it.
 *
 * Each locale has its own root layout, so the switch is a full page load: the theme script runs again and the
 * saved theme stays.
 */
export function LocaleSwitcher({ locale, path, className }: { locale: Locale; path: string; className?: string }) {
  return (
    <form action={chooseLanguage} aria-label="Language" className={cn(segmentedGroup, className)}>
      <input type="hidden" name="path" value={path} />
      {LOCALES.map((l) => (
        <button
          key={l}
          type="submit"
          name="locale"
          value={l}
          lang={l}
          aria-pressed={l === locale}
          aria-label={LOCALE_NAMES[l]}
          className={segmentedItem(l === locale)}
        >
          <span className="sm:hidden">{LOCALE_SHORT_NAMES[l]}</span>
          <span className="hidden sm:inline">{LOCALE_NAMES[l]}</span>
        </button>
      ))}
    </form>
  );
}
