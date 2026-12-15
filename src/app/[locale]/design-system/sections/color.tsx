import { NatureBadge } from "@/components/ui/badge";
import { OracleCard } from "@/components/ui/card";
import { SignGlyph } from "@/components/astro/glyphs";
import { ELEMENTS, NATURES, SIGNS, SIGN_ORDER } from "@/lib/astro/symbols";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { stagger } from "@/lib/motion";
import { type Dictionary } from "@/i18n/dictionaries";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section, Sub } from "./shared";

/* 02 · The brand palette and the semantic tokens components use. */

/** Raw brand values, shown here on purpose to document the palette. */
const BRAND_SWATCHES = [
  { key: "paper", hex: "#F6DECF" },
  { key: "cream", hex: "#FDF1E7" },
  { key: "peach", hex: "#ECC6B0" },
  { key: "night", hex: "#141B5C" },
  { key: "cobalt", hex: "#2340C4" },
  { key: "cornflower", hex: "#6E9BE8" },
  { key: "lavender", hex: "#BBCDF5" },
  { key: "abyss", hex: "#0E1340" },
] as const;

export function Colors({ c, t }: { c: DesignSystemContent; t: Dictionary }) {
  return (
    <Section id="color" eyebrow={eyebrowFor(c, "color")} title={c.color.title} intro={c.color.intro}>
      <Sub title={c.color.brandTitle}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BRAND_SWATCHES.map((s, i) => (
            <div key={s.key} className="animate-rise" style={stagger(i)}>
              <div className="portal aspect-[4/5] border border-line" style={{ background: `var(--brand-${s.key})` }} />
              <p className="display mt-2 text-sm">{c.color.swatches[s.key].name}</p>
              <p className="font-display text-xs tabular-nums text-muted">{s.hex}</p>
              <p className="text-sm italic text-muted">{c.color.swatches[s.key].use}</p>
            </div>
          ))}
        </div>
      </Sub>

      <Sub title={c.color.natureTitle} className="mt-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {NATURES.map((n) => (
            <OracleCard key={n} pad="sm" frame={false} className={NATURE_STYLES[n].tinted}>
              <NatureBadge nature={n} />
              <p className="display mt-3 text-sm">{c.color.natures[n].name}</p>
              <p className="text-sm text-ink/85">{c.color.natures[n].d}</p>
            </OracleCard>
          ))}
        </div>
      </Sub>
      <p className="mt-4 max-w-3xl text-sm italic text-muted">{c.color.tintRule}</p>

      <Sub title={c.color.elementsTitle} className="mt-12">
        <div className="flex flex-wrap gap-3">
          {ELEMENTS.map((el) => (
            <span key={el} className="flex items-center gap-3 rounded-full border border-line bg-surface px-4 py-2">
              <span className="flex gap-1 text-xl">
                {SIGN_ORDER.filter((s) => SIGNS[s].element === el).map((s) => (
                  <SignGlyph key={s} id={s} colored />
                ))}
              </span>
              <span className="eyebrow text-muted">{t.elements[el]}</span>
            </span>
          ))}
        </div>
      </Sub>

      <Sub title={c.color.modesTitle} className="mt-12">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="notched bg-[var(--brand-paper)] p-6 text-[var(--brand-night)]">
            <p className="eyebrow">{c.color.light.label}</p>
            <p className="mt-2">{c.color.light.text}</p>
          </div>
          <div className="notched bg-[var(--brand-abyss)] p-6 text-[var(--brand-paper)]">
            <p className="eyebrow">{c.color.dark.label}</p>
            <p className="mt-2">{c.color.dark.text}</p>
          </div>
        </div>
      </Sub>
    </Section>
  );
}
