import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getSampleData } from "@/lib/mock/sample-data";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import { designSystemEn, type DesignSystemContent } from "./content.en";
import { designSystemPtBR } from "./content.pt-BR";
import { SECTIONS } from "./sections/shared";
import { Hero } from "./sections/hero";
import { Principles } from "./sections/principles";
import { Colors } from "./sections/color";
import { Typography } from "./sections/type";
import { Iconography } from "./sections/icons";
import { ShapesMotion } from "./sections/shape";
import { Primitives } from "./sections/primitives";
import { AstroComponents } from "./sections/astro";
import { CalendarSection } from "./sections/calendar";
import { Voice } from "./sections/voice";

/*
 * Living design system: a cover, a bar of section links, then one section per file in sections/. Every piece of
 * text comes from content.<locale>.ts (page copy) or the i18n dictionaries (component labels), so the whole page
 * follows the language switcher.
 */

const CONTENT: Record<Locale, DesignSystemContent> = { en: designSystemEn, "pt-BR": designSystemPtBR };

export async function generateMetadata({ params }: PageProps<"/[locale]/design-system">): Promise<Metadata> {
  const { locale } = await params;
  return { title: `${CONTENT[isLocale(locale) ? locale : "en"].title} · Astro Plan` };
}

export default async function DesignSystemPage({ params }: PageProps<"/[locale]/design-system">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sample = getSampleData(locale);
  const c = CONTENT[locale];
  const t = getDictionary(locale);

  return (
    <div className="flex-1">
      <Hero c={c} />
      <nav className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:px-8">
          {/* Section links scroll; the language and theme controls stay put */}
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {SECTIONS.map((id) => (
              <a
                key={id}
                href={`#${id}`}
                className="eyebrow shrink-0 rounded-full px-3 py-2 text-[0.62rem] text-muted transition-colors hover:bg-sky-soft/40 hover:text-ink"
              >
                {c.nav[id]}
              </a>
            ))}
          </div>
          <LocaleSwitcher locale={locale} path="/design-system" className="shrink-0" />
          <ThemeToggle className="shrink-0" />
        </div>
      </nav>

      <main className="mx-auto max-w-6xl space-y-28 px-4 py-16 sm:px-8">
        <Principles c={c} />
        <Colors c={c} t={t} />
        <Typography c={c} />
        <Iconography c={c} />
        <ShapesMotion c={c} />
        <Primitives c={c} t={t} sample={sample} />
        <AstroComponents c={c} sample={sample} />
        <CalendarSection c={c} locale={locale} sample={sample} />
        <Voice c={c} />
      </main>

      <footer className="border-t border-line py-10 text-center">
        <p className="eyebrow text-muted">{c.footer}</p>
      </footer>
    </div>
  );
}
