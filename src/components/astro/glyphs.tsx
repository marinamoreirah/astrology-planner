"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import {
  ASPECTS,
  PLANET_GLYPHS,
  SIGNS,
  textGlyph,
  type AspectId,
  type Nature,
  type PlanetId,
  type SignId,
} from "@/lib/astro/symbols";
import { NATURE_STYLES } from "@/lib/nature-styles";

/** Noto Sans Symbols draws glyphs small for their em box; compensate without fighting the parent size. */
function Scaled({ children }: { children: ReactNode }) {
  return <span className="text-[1.2em] leading-none">{children}</span>;
}

const elementText = { fire: "text-fire", earth: "text-earth", air: "text-air", water: "text-water" } as const;

export function PlanetGlyph({ id, className, title = true }: { id: PlanetId; className?: string; title?: boolean }) {
  const { t } = useI18n();
  const glyph = PLANET_GLYPHS[id];
  const isText = glyph.length > 1; // AC / MC
  return (
    <span
      className={cn(isText ? "font-display text-[0.55em] font-semibold tracking-wider" : "glyph", "inline-block", className)}
      title={title ? t.planets[id] : undefined}
      aria-label={t.planets[id]}
      role="img"
    >
      {isText ? glyph : <Scaled>{textGlyph(glyph)}</Scaled>}
    </span>
  );
}

export function SignGlyph({ id, className, colored = false }: { id: SignId; className?: string; colored?: boolean }) {
  const { t } = useI18n();
  return (
    <span
      className={cn("glyph inline-block", colored && elementText[SIGNS[id].element], className)}
      title={t.signs[id]}
      aria-label={t.signs[id]}
      role="img"
    >
      <Scaled>{textGlyph(SIGNS[id].glyph)}</Scaled>
    </span>
  );
}

export function AspectGlyph({ id, className, nature }: { id: AspectId; className?: string; nature?: Nature }) {
  const { t } = useI18n();
  return (
    <span
      className={cn("glyph inline-block", NATURE_STYLES[nature ?? ASPECTS[id].nature].text, className)}
      title={t.aspects[id]}
      aria-label={t.aspects[id]}
      role="img"
    >
      <Scaled>{textGlyph(ASPECTS[id].glyph)}</Scaled>
    </span>
  );
}

/** "♃ ☌ ☉": the transit formula, always in this order: transiting planet, aspect, natal point. */
export function TransitFormula({
  transiting,
  aspect,
  natal,
  nature,
  className,
}: {
  transiting: PlanetId;
  aspect: AspectId;
  natal: PlanetId;
  nature?: Nature;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-[0.35em] text-[1.35em]", className)}>
      <PlanetGlyph id={transiting} />
      <AspectGlyph id={aspect} nature={nature} className="text-[0.85em]" />
      <PlanetGlyph id={natal} />
    </span>
  );
}
