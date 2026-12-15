"use client";

import { useTransition } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { chooseLanguage } from "@/lib/settings/actions";
import { segmentedGroup, segmentedItem } from "./segmented";
import { LOCALES, LOCALE_NAMES, LOCALE_SHORT_NAMES, type Locale } from "@/i18n/config";

/**
 * The app's language, one button per supported language. Choosing saves it for every screen and every reading
 * written from then on, and reopens `path` (the route after the locale, e.g. "/settings") in it.
 *
 * The page is then loaded in full, not navigated to: each locale has its own root layout, and rendering a new one
 * on the client would leave its theme script unrun (React warns about the script tag) and drop the saved theme.
 */
export function LocaleSwitcher({ locale, path, className }: { locale: Locale; path: string; className?: string }) {
  const { t } = useI18n();
  const [pending, start] = useTransition();
  const choose = (l: Locale) =>
    start(async () => {
      await chooseLanguage(l);
      // A full load on purpose, as the comment above explains
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(`/${l}${path}`);
    });
  return (
    <div role="group" aria-label={t.ui.language} aria-busy={pending} className={cn(segmentedGroup, className)}>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          disabled={pending}
          aria-pressed={l === locale}
          aria-label={LOCALE_NAMES[l]}
          onClick={() => choose(l)}
          className={segmentedItem(l === locale)}
        >
          <span className="sm:hidden">{LOCALE_SHORT_NAMES[l]}</span>
          <span className="hidden sm:inline">{LOCALE_NAMES[l]}</span>
        </button>
      ))}
    </div>
  );
}
