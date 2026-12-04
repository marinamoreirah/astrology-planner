"use client";

import { useState, type CSSProperties } from "react";
import { Search } from "lucide-react";
import { stagger } from "@/lib/motion";
import { useI18n } from "@/i18n/provider";
import { fold, GLOSSARY_CATEGORIES, TERMS, termsIn, type GlossaryCategory, type GlossaryText, type TermId } from "@/lib/glossary";
import { ArchMedallion, OracleCard } from "@/components/ui/card";
import { Input } from "@/components/ui/field";
import { AspectGlyph, PlanetGlyph } from "@/components/astro/glyphs";
import { Comet, Constellation, Crescent, Key, Starburst, Sun } from "@/components/ornaments/ornaments";

/** The ornament that stands for each category, in its header and on the terms that have no glyph of their own. */
const CATEGORY_ORNAMENT: Record<GlossaryCategory, typeof Sun> = {
  chart: Constellation,
  aspects: Starburst,
  planets: Sun,
  motion: Comet,
  moon: Crescent,
  techniques: Key,
};

/** The glossary page body: a search, links to each section, and the terms by category. */
export function Glossary({ text }: { text: GlossaryText }) {
  const { t } = useI18n();
  const [query, setQuery] = useState("");
  const q = fold(query.trim());
  const matches = (id: TermId) => {
    const term = text.terms[id];
    return !q || [term.name, ...term.forms, term.short, term.long].some((s) => fold(s).includes(q));
  };
  const sections = GLOSSARY_CATEGORIES.map((category) => ({ category, ids: termsIn(category).filter(matches) })).filter((s) => s.ids.length);

  return (
    <div className="space-y-10">
      <div className="space-y-4">
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.glossary.search}
          aria-label={t.glossary.search}
          leadingIcon={<Search />}
          className="max-w-md"
        />
        <nav aria-label={t.glossary.sections} className="flex flex-wrap gap-x-1 gap-y-2">
          {GLOSSARY_CATEGORIES.map((category) => (
            <a
              key={category}
              href={`#${category}`}
              onClick={() => setQuery("")}
              className="eyebrow rounded-full px-3 py-1.5 text-[0.6rem] text-muted transition-colors hover:bg-sky-soft/40 hover:text-ink"
            >
              {text.categories[category].title}
            </a>
          ))}
        </nav>
      </div>

      {sections.length ? (
        sections.map(({ category, ids }) => {
          const Ornament = CATEGORY_ORNAMENT[category];
          return (
            <section key={category} id={category} aria-labelledby={`${category}-title`} className="scroll-mt-20 space-y-5">
              <header className="flex items-start gap-3">
                <Ornament size={22} className="mt-1 shrink-0 text-primary" />
                <div>
                  <h2 id={`${category}-title`} className="display text-xl sm:text-2xl">
                    {text.categories[category].title}
                  </h2>
                  <p className="mt-1 text-muted">{text.categories[category].intro}</p>
                </div>
              </header>
              <div className="grid gap-4 md:grid-cols-2">
                {ids.map((id, i) => (
                  <TermCard key={id} id={id} text={text} style={stagger(i)} onFollow={() => setQuery("")} />
                ))}
              </div>
            </section>
          );
        })
      ) : (
        <p className="rounded-lg border border-dashed border-line p-8 text-center italic text-muted">{t.glossary.empty(query.trim())}</p>
      )}
    </div>
  );
}

function TermCard({ id, text, style, onFollow }: { id: TermId; text: GlossaryText; style: CSSProperties; onFollow: () => void }) {
  const { t } = useI18n();
  const { category, glyph, related } = TERMS[id];
  const term = text.terms[id];
  const Ornament = CATEGORY_ORNAMENT[category];
  return (
    <OracleCard
      id={id}
      pad="sm"
      style={style}
      // The term a link leads to lights up briefly, so the eye finds it
      className="animate-rise scroll-mt-20 target:animate-arrive"
    >
      <article className="flex gap-4">
        <ArchMedallion size="sm" className="border-line-strong text-ink">
          {glyph && "aspect" in glyph ? (
            <AspectGlyph id={glyph.aspect} />
          ) : glyph ? (
            <PlanetGlyph id={glyph.planet} title={false} />
          ) : (
            <Ornament size={16} className="text-primary" />
          )}
        </ArchMedallion>
        <div className="min-w-0 space-y-2">
          <h3 className="display text-lg leading-tight">{term.name}</h3>
          <p className="font-serif italic text-ink">{term.short}</p>
          <p className="text-sm leading-relaxed text-muted">{term.long}</p>
          {related?.length ? (
            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-1 text-sm">
              <span className="eyebrow text-[0.55rem] text-primary">{t.glossary.related}</span>
              {related.map((r) => (
                <a key={r} href={`#${r}`} onClick={onFollow} className="underline decoration-line-strong underline-offset-4 hover:decoration-primary">
                  {text.terms[r].name}
                </a>
              ))}
            </p>
          ) : null}
        </div>
      </article>
    </OracleCard>
  );
}
