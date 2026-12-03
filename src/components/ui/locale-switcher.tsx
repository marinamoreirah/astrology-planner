import { cn } from "@/lib/cn";
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT_NAMES, type Locale } from "@/i18n/config";

/**
 * Links to the same page in every supported language. `path` is the route after the locale, e.g. "/design-system".
 *
 * Plain <a> on purpose: each locale has its own root layout, and a client-side switch would re-create <html>
 * and drop the saved theme. A full page load runs the theme script again, and switching languages is rare.
 */
export function LocaleSwitcher({ locale, path, className }: { locale: Locale; path: string; className?: string }) {
  return (
    <nav aria-label="Language" className={cn("flex items-center gap-1 rounded-full border border-line p-1", className)}>
      {LOCALES.map((l) => (
        <a
          key={l}
          href={`/${l}${path}`}
          hrefLang={l}
          lang={l}
          aria-current={l === locale ? "page" : undefined}
          aria-label={LOCALE_NAMES[l]}
          className={cn(
            "eyebrow rounded-full px-3 py-1.5 text-[0.6rem] transition-colors",
            l === locale ? "bg-surface-ink text-on-surface-ink" : "text-muted hover:text-ink",
          )}
        >
          <span className="sm:hidden">{LOCALE_SHORT_NAMES[l]}</span>
          <span className="hidden sm:inline">{LOCALE_NAMES[l]}</span>
        </a>
      ))}
    </nav>
  );
}
