import { OracleCard } from "@/components/ui/card";
import { PlanetGlyph, TransitFormula } from "@/components/astro/glyphs";
import { PLANET_IDS } from "@/lib/astro/symbols";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section } from "./shared";

/* 03 · Typefaces and the type scale. */

export function Typography({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="type" eyebrow={eyebrowFor(c, "type")} title={c.type.title} intro={c.type.intro}>
      <div className="grid gap-6 lg:grid-cols-2">
        <OracleCard pad="lg">
          <p className="eyebrow text-primary">{c.type.displayLabel}</p>
          <p className="display mt-4 text-4xl">{c.type.displaySamples[0]}</p>
          <p className="display mt-3 text-xl">{c.type.displaySamples[1]}</p>
          <p className="eyebrow mt-4">{c.type.labelSample}</p>
          <p className="mt-5 text-sm text-muted">{c.type.displayNote}</p>
        </OracleCard>
        <OracleCard pad="lg">
          <p className="eyebrow text-primary">{c.type.readingLabel}</p>
          <p className="mt-4 text-2xl leading-snug">
            {c.type.readingSample.before}
            <em>{c.type.readingSample.em}</em>
            {c.type.readingSample.after}
          </p>
          <p className="mt-4 leading-relaxed text-muted">{c.type.readingNote}</p>
        </OracleCard>
      </div>
      <OracleCard className="mt-6" pad="lg">
        <p className="eyebrow text-primary">{c.type.glyphLabel}</p>
        <div className="mt-4 flex flex-wrap items-end gap-x-8 gap-y-4">
          <span className="text-5xl">
            <TransitFormula transiting="saturn" aspect="trine" natal="sun" />
          </span>
          <span className="flex gap-3 text-3xl">
            {PLANET_IDS.slice(0, 7).map((p) => (
              <PlanetGlyph key={p} id={p} />
            ))}
          </span>
        </div>
        <p className="mt-4 text-sm text-muted">{c.type.scale}</p>
      </OracleCard>
    </Section>
  );
}
