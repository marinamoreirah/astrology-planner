import { type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Comet, Constellation, Crystal, Eye, Key, ORNAMENTS, Starburst } from "@/components/ornaments/ornaments";
import { AspectGlyph, PlanetGlyph, SignGlyph } from "@/components/astro/glyphs";
import { MoonPhase } from "@/components/astro/moon-phase";
import { EclipseMarker } from "@/components/astro/reading";
import { ASPECT_IDS, PLANET_IDS, SIGN_ORDER } from "@/lib/astro/symbols";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { stagger } from "@/lib/motion";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section, Sub } from "./shared";

/* 04 · Ornaments, glyphs and Moon phases. */

const MOON_PHASES = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];

const ICON_ROLES = [
  { key: "crystal", Icon: Crystal, tone: NATURE_STYLES.favorable.text },
  { key: "comet", Icon: Comet, tone: NATURE_STYLES.tense.text },
  { key: "eye", Icon: Eye, tone: NATURE_STYLES.mixed.text },
  { key: "key", Icon: Key, tone: "text-primary" },
  { key: "constellation", Icon: Constellation, tone: NATURE_STYLES.eclipse.text },
  { key: "sparkle", Icon: Starburst, tone: "text-primary" },
] as const;

/** Small bordered tile used to display one glyph. */
function GlyphTile({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  return (
    <span className={cn("flex flex-col items-center gap-1 rounded-md border border-line bg-surface py-3", className)} style={style}>
      {children}
    </span>
  );
}

export function Iconography({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="icons" eyebrow={eyebrowFor(c, "icons")} title={c.icons.title} intro={c.icons.intro}>
      <Sub title={c.icons.ornamentsTitle}>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-11">
          {Object.entries(ORNAMENTS).map(([name, Icon], i) => (
            <GlyphTile
              key={name}
              className="gap-2 py-5 text-primary transition-transform duration-500 hover:-translate-y-1 animate-rise"
              style={stagger(i)}
            >
              <Icon size={28} />
              <span className="eyebrow text-[0.55rem] text-muted">{name}</span>
            </GlyphTile>
          ))}
        </div>
        <div className="mt-5 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {ICON_ROLES.map(({ key, Icon, tone }) => (
            <p key={key} className="flex items-center gap-2">
              <Icon size={16} className={tone} />
              <span className="eyebrow text-[0.6rem]">{c.icons.roles[key].name}</span>
              <span className="italic text-muted">= {c.icons.roles[key].use}</span>
            </p>
          ))}
        </div>
      </Sub>

      <Sub title={c.icons.planetsTitle} className="mt-12">
        <div className="flex flex-wrap gap-2">
          {PLANET_IDS.map((p) => (
            <GlyphTile key={p} className="min-w-24 rounded-b-md rounded-t-full px-3 pb-2 pt-4">
              <PlanetGlyph id={p} className="text-2xl" />
            </GlyphTile>
          ))}
        </div>
      </Sub>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <Sub title={c.icons.signsTitle}>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {SIGN_ORDER.map((s) => (
              <GlyphTile key={s}>
                <SignGlyph id={s} colored className="text-2xl" />
              </GlyphTile>
            ))}
          </div>
        </Sub>
        <Sub title={c.icons.aspectsTitle}>
          <div className="grid grid-cols-3 gap-2">
            {ASPECT_IDS.map((a) => (
              <GlyphTile key={a}>
                <AspectGlyph id={a} className="text-2xl" />
              </GlyphTile>
            ))}
          </div>
        </Sub>
      </div>

      <Sub title={c.icons.moonTitle} className="mt-12">
        <div className="flex flex-wrap items-center gap-5 text-ink">
          {MOON_PHASES.map((p) => (
            <MoonPhase key={p} phase={p} size={40} />
          ))}
          <span className="mx-2 h-10 border-l border-line" />
          <MoonPhase phase={0} size={40} eclipse />
          <MoonPhase phase={0.5} size={40} eclipse />
          <EclipseMarker kind="solar" size={40} />
          <EclipseMarker kind="lunar" size={40} />
        </div>
        <p className="mt-3 text-sm italic text-muted">{c.icons.hoverNote}</p>
      </Sub>
    </Section>
  );
}
