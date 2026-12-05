import type { Metadata } from "next";
import { Suspense, type CSSProperties, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { isLocale, type Locale } from "@/i18n/config";
import { Button } from "@/components/ui/button";
import { NatureBadge, Tag } from "@/components/ui/badge";
import { OracleCard, Portal, SectionTitle } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LocaleSwitcher } from "@/components/ui/locale-switcher";
import {
  Comet,
  Constellation,
  CornerRays,
  Crescent,
  Crystal,
  Eye,
  Key,
  ORNAMENTS,
  Sparkle,
  Sprig,
  StarField,
  Starburst,
} from "@/components/ornaments/ornaments";
import { AspectGlyph, PlanetGlyph, SignGlyph, TransitFormula } from "@/components/astro/glyphs";
import { MoonPhase } from "@/components/astro/moon-phase";
import { CycleTimeline, EclipseMarker, IntensityMeter, TransitCard } from "@/components/astro/reading";
import { ChartWheel } from "@/components/astro/chart-wheel";
import { PositionsTable } from "@/components/astro/positions-table";
import { CalendarExplorer } from "@/components/astro/calendar/explorer";
import { ASPECT_IDS, ELEMENTS, NATURES, PLANET_IDS, SIGNS, SIGN_ORDER } from "@/lib/astro/symbols";
import { getSampleData, type SampleData } from "@/lib/mock/sample-data";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { stagger } from "@/lib/motion";
import { getDictionary, type Dictionary } from "@/i18n/dictionaries";
import { OverlaysDemo } from "./demos";
import { PersonForm } from "@/components/people/person-form";
import { PersonCard } from "@/components/people/person-card";
import { TransitList } from "@/components/astro/transit-list";
import { Notice } from "@/components/app/notice";
import { EmptyState } from "@/components/app/empty-state";
import { Field, Input } from "@/components/ui/field";
import { transitsByMonth } from "@/lib/forecast/plan-view";
import { designSystemEn, type DesignSystemContent } from "./content.en";
import { designSystemPtBR } from "./content.pt-BR";

/*
 * Living design system. Every piece of text comes from content.<locale>.ts (page copy) or the
 * i18n dictionaries (component labels), so the whole page follows the language switcher.
 */

const CONTENT: Record<Locale, DesignSystemContent> = { en: designSystemEn, "pt-BR": designSystemPtBR };

/** Section order. The numbers in the section labels follow this list. */
const SECTIONS = ["principles", "color", "type", "icons", "shape", "primitives", "astro", "calendar", "voice"] as const;
type SectionId = (typeof SECTIONS)[number];

/** "03 · Type" */
function eyebrowFor(c: DesignSystemContent, id: SectionId) {
  return `${String(SECTIONS.indexOf(id) + 1).padStart(2, "0")} · ${c.nav[id]}`;
}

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
        <Section id="calendar" eyebrow={eyebrowFor(c, "calendar")} title={c.calendar.title} intro={c.calendar.intro}>
          {/* The zoom and day live in this page's URL too; the page has one sticky bar, so the calendar's sticks right under it */}
          <Suspense>
            <div className="[--calendar-top:var(--header-h)]">
              <CalendarExplorer
                base={`/${locale}/design-system`}
                data={{
                  year: 2027,
                  month: 8,
                  transits: sample.transits,
                  days: sample.days,
                  monthSummaries: { 8: sample.monthSummary },
                  monthTransits: transitsByMonth(2027, sample.yearBars),
                  weekSummaries: { [sample.weekStart]: sample.weekSummary },
                  yearBars: sample.yearBars,
                  eclipses: sample.eclipses,
                }}
              />
            </div>
          </Suspense>
        </Section>
        <Voice c={c} />
      </main>

      <footer className="border-t border-line py-10 text-center">
        <p className="eyebrow text-muted">{c.footer}</p>
      </footer>
    </div>
  );
}

/* ================= HERO (oracle deck cover) ================= */

function Hero({ c }: { c: DesignSystemContent }) {
  const scattered: { el: ReactNode; cls: string }[] = [
    { el: <Starburst size={30} />, cls: "left-[8%] top-[22%] animate-twinkle" },
    { el: <Crescent size={44} />, cls: "right-[9%] top-[30%] animate-float" },
    { el: <Eye size={36} />, cls: "left-[12%] bottom-[22%] animate-float" },
    { el: <Key size={34} />, cls: "right-[12%] bottom-[18%] rotate-[-20deg]" },
    { el: <Sprig size={40} />, cls: "left-[24%] top-[10%] hidden md:block" },
    { el: <Crystal size={30} />, cls: "right-[24%] top-[12%] hidden md:block animate-float" },
    { el: <Sparkle size={18} />, cls: "left-[30%] bottom-[12%] animate-twinkle hidden md:block" },
    { el: <Sparkle size={14} />, cls: "right-[30%] bottom-[30%] animate-twinkle hidden md:block" },
  ];
  return (
    <header className="relative overflow-hidden bg-sky text-[var(--brand-cream)] dark:bg-surface dark:text-ornament">
      <StarField count={26} seed={3} className="opacity-80" />
      <CornerRays size={140} className="absolute left-0 top-0 opacity-70" />
      <CornerRays size={140} className="absolute right-0 top-0 -scale-x-100 opacity-70" />
      <CornerRays size={140} className="absolute bottom-0 left-0 -scale-y-100 opacity-70" />
      <CornerRays size={140} className="absolute bottom-0 right-0 -scale-100 opacity-70" />
      {scattered.map((s, i) => (
        <span key={i} className={cn("pointer-events-none absolute", s.cls)} style={stagger(i)}>
          {s.el}
        </span>
      ))}
      <div className="relative mx-auto flex max-w-6xl justify-center px-4 py-14 sm:py-20">
        <Portal
          className="w-full max-w-[400px] border-[var(--brand-cream)] text-[var(--brand-cream)] dark:border-ornament dark:text-ornament"
          innerClassName="border-[var(--brand-cream)] bg-[var(--brand-paper)] pb-12 pt-20 text-[var(--brand-night)] dark:border-ornament sm:pt-24"
        >
          <Eye size={42} className="mx-auto text-[var(--brand-cobalt)]" />
          <p className="eyebrow mt-4 text-[var(--brand-cobalt)]">{c.hero.eyebrow}</p>
          <h1 className="display mt-4 text-[2rem] leading-[1.15] sm:text-[2.4rem]">
            {c.hero.title[0]}
            <br />
            {c.hero.title[1]}
          </h1>
          <div className="my-6 flex items-center justify-center gap-3 text-[var(--brand-cobalt)]">
            <Sparkle size={12} className="animate-twinkle" />
            <Starburst size={18} />
            <Sparkle size={12} className="animate-twinkle" style={stagger(3)} />
          </div>
          <p className="eyebrow text-[0.66rem] leading-relaxed">
            {c.hero.tagline[0]}
            <br />
            {c.hero.tagline[1]}
          </p>
        </Portal>
      </div>
    </header>
  );
}

/* ================= helpers ================= */

function Section({ id, eyebrow, title, children, intro }: { id: string; eyebrow: string; title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <SectionTitle eyebrow={eyebrow} title={title}>
        {intro}
      </SectionTitle>
      <div className="mt-10">{children}</div>
    </section>
  );
}

function Sub({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h3 className="eyebrow mb-4 flex items-center gap-2 text-muted">
        <Sparkle size={9} className="text-primary" />
        {title}
      </h3>
      {children}
    </div>
  );
}

/** A list of things the app never does, crossed out. Used for the visual and the voice don'ts. */
function DontList({ items }: { items: string[] }) {
  return (
    <ul className="mt-3 grid gap-2 sm:grid-cols-2">
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <X aria-hidden className="mt-1 size-3.5 shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  );
}

/* ================= 01 PRINCIPLES ================= */

const PRINCIPLE_ICONS = [Sparkle, Starburst, Crescent, Eye];

function Principles({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="principles" eyebrow={eyebrowFor(c, "principles")} title={c.principles.title} intro={c.principles.intro}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {c.principles.ideas.map((p, i) => {
          const Icon = PRINCIPLE_ICONS[i];
          return (
            <OracleCard key={p.t} className="animate-rise" style={stagger(i)}>
              <Icon size={22} className="text-primary" />
              <h3 className="display mt-4 text-base">{p.t}</h3>
              <p className="mt-2 text-muted">{p.d}</p>
            </OracleCard>
          );
        })}
      </div>
      <OracleCard tone="ink" className="mt-6" rays>
        <p className="eyebrow">{c.principles.neverTitle}</p>
        <DontList items={c.principles.never} />
      </OracleCard>
    </Section>
  );
}

/* ================= 02 COLOR ================= */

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

function Colors({ c, t }: { c: DesignSystemContent; t: Dictionary }) {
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

/* ================= 03 TYPE ================= */

function Typography({ c }: { c: DesignSystemContent }) {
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

/* ================= 04 ICONS ================= */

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

function Iconography({ c }: { c: DesignSystemContent }) {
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

/* ================= 05 SHAPE & MOTION ================= */

function ShapesMotion({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="shape" eyebrow={eyebrowFor(c, "shape")} title={c.shape.title} intro={c.shape.intro}>
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <OracleCard className="h-56" pad="lg" rays>
            <p className="eyebrow">{c.shape.card.label}</p>
            <p className="mt-3 text-muted">{c.shape.card.text}</p>
          </OracleCard>
          <p className="mt-2 text-sm italic text-muted">.notched + OracleCard</p>
        </div>
        <div>
          <Portal className="h-56 text-primary" innerClassName="flex items-end justify-center pb-6 text-ink">
            <p className="eyebrow">{c.shape.portal.label}</p>
          </Portal>
          <p className="mt-2 text-sm italic text-muted">{c.shape.portal.note}</p>
        </div>
        <div>
          <div className="relative h-56 overflow-hidden rounded-lg bg-surface-ink text-ornament">
            <StarField count={18} seed={11} />
            <CornerRays size={90} className="absolute left-0 top-0 opacity-60" />
            <Crescent size={48} className="absolute bottom-6 right-6 animate-float" />
          </div>
          <p className="mt-2 text-sm italic text-muted">{c.shape.starsNote}</p>
        </div>
      </div>
      <OracleCard className="mt-6">
        <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {c.shape.motion.map((m) => (
            <div key={m.name}>
              <p className="eyebrow">{m.name}</p>
              <p className="mt-1 text-muted">{m.d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm italic text-muted">{c.shape.easingNote}</p>
      </OracleCard>
    </Section>
  );
}

/* ================= 06 PRIMITIVES ================= */

function Primitives({ c, t, sample }: { c: DesignSystemContent; t: Dictionary; sample: SampleData }) {
  const b = c.primitives.buttons;
  return (
    <Section id="primitives" eyebrow={eyebrowFor(c, "primitives")} title={c.primitives.title}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-10">
          <Sub title={c.primitives.buttonsTitle}>
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                <Sparkle size={13} /> {b.primary}
              </Button>
              <Button variant="ink">{b.ink}</Button>
              <Button variant="outline">{b.outline}</Button>
              <Button variant="ghost">{b.ghost}</Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button size="sm">{b.small}</Button>
              <Button size="lg">{b.large}</Button>
              <Button disabled>{b.disabled}</Button>
            </div>
          </Sub>
          <Sub title={c.primitives.badgesTitle}>
            <div className="flex flex-wrap gap-2">
              {NATURES.map((n) => (
                <NatureBadge key={n} nature={n} />
              ))}
              <Tag>9</Tag>
              <Tag>
                <SignGlyph id="leo" />
              </Tag>
              <Tag>×3</Tag>
            </div>
          </Sub>
          <Sub title={c.primitives.overlaysTitle}>
            <OverlaysDemo sample={sample} labels={c.primitives} />
          </Sub>
          <Sub title={c.primitives.personCardTitle}>
            <PersonCard person={sample.person} sunSign="leo" href="#primitives" t={t} />
          </Sub>
          <Sub title={c.primitives.statesTitle}>
            <div className="space-y-4">
              <Field label={t.form.birthDate} htmlFor="ds-error" error={t.form.errorMessage}>
                <Input id="ds-error" aria-invalid defaultValue="1890-02-31" />
              </Field>
              <Notice>{t.settings.llm.keySet}</Notice>
              <Notice tone="warning">{t.readings.problems.missingKey}</Notice>
              <EmptyState title={t.people.empty.title} body={t.people.empty.body} />
            </div>
          </Sub>
        </div>
        <Sub title={c.primitives.formTitle}>
          <OracleCard pad="lg">
            <PersonForm preview />
          </OracleCard>
        </Sub>
      </div>
    </Section>
  );
}

/* ================= 07 ASTRO COMPONENTS ================= */

function AstroComponents({ c, sample }: { c: DesignSystemContent; sample: SampleData }) {
  return (
    <Section id="astro" eyebrow={eyebrowFor(c, "astro")} title={c.astro.title} intro={c.astro.intro}>
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <Sub title={c.astro.fullTitle}>
          <TransitCard t={sample.byId["jup-sun"]} />
        </Sub>
        <div className="space-y-10">
          <Sub title={c.astro.compactTitle}>
            <TransitList transits={[sample.byId["pluto-mars"], sample.byId["ura-mer"], sample.byId["sat-sun"]]} />
            <p className="mt-3 text-sm italic text-muted">{c.astro.compactNote}</p>
          </Sub>
          <Sub title={c.astro.intensityTitle}>
            <div className="flex flex-wrap gap-5">
              {NATURES.map((n, i) => (
                <IntensityMeter key={n} value={[4, 5, 3, 4][i]} nature={n} />
              ))}
            </div>
          </Sub>
          <Sub title={c.astro.cycleTitle}>
            <OracleCard>
              <CycleTimeline hits={sample.byId["eclipse-aug"].connections} nature="eclipse" />
            </OracleCard>
          </Sub>
        </div>
      </div>
      <Sub title={c.astro.chartTitle} className="mt-14">
        <div className="grid items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
          <OracleCard pad="md" className="flex justify-center">
            <ChartWheel chart={sample.chart} />
          </OracleCard>
          <PositionsTable chart={sample.chart} />
        </div>
      </Sub>
    </Section>
  );
}

/* ================= 09 VOICE ================= */

function Voice({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="voice" eyebrow={eyebrowFor(c, "voice")} title={c.voice.title} intro={c.voice.intro}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.voice.rules.map((r, i) => (
          <OracleCard key={r.t} className="animate-rise" style={stagger(i)}>
            <h3 className="display text-sm">{r.t}</h3>
            <p className="mt-2 text-muted">{r.d}</p>
            <p className="mt-4 border-l-2 border-primary/50 pl-3 font-serif italic">{r.ex}</p>
          </OracleCard>
        ))}
      </div>
      <OracleCard tone="ink" className="mt-6">
        <p className="eyebrow">{c.voice.bannedTitle}</p>
        <DontList items={c.voice.banned} />
        <p className="mt-4 text-sm italic opacity-80">{c.voice.checkerNote}</p>
      </OracleCard>
    </Section>
  );
}
