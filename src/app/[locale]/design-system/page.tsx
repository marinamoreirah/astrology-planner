import type { Metadata } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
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
import { CalendarExplorer } from "@/components/astro/calendar";
import { ASPECT_IDS, PLANET_IDS, SIGNS, SIGN_ORDER } from "@/lib/astro/symbols";
import { getSampleData, type SampleData } from "@/lib/mock/sample-data";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { BirthFormDemo, CompactListDemo, OverlaysDemo } from "./demos";

/*
 * Living design system. Documentation copy on this page is English (it is developer documentation);
 * every component sample follows the active locale.
 */

export const metadata: Metadata = { title: "Design system · Astrology Planner" };

const NAV = [
  ["principles", "Principles"],
  ["color", "Color"],
  ["type", "Type"],
  ["icons", "Icons"],
  ["shape", "Shape & motion"],
  ["primitives", "Primitives"],
  ["astro", "Astro components"],
  ["calendar", "Calendar"],
  ["voice", "Voice"],
] as const;

export default async function DesignSystemPage({ params }: PageProps<"/[locale]/design-system">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const sample = getSampleData(locale);

  return (
    <div className="flex-1">
      <Hero />
      <nav className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2 sm:px-8">
          {/* Section links scroll; the language and theme controls stay put */}
          <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
            {NAV.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="eyebrow shrink-0 rounded-full px-3 py-2 text-[0.62rem] text-muted transition-colors hover:bg-sky-soft/40 hover:text-ink"
              >
                {label}
              </a>
            ))}
          </div>
          <LocaleSwitcher locale={locale} path="/design-system" className="shrink-0" />
          <ThemeToggle className="shrink-0" />
        </div>
      </nav>

      <main className="mx-auto max-w-6xl space-y-28 px-4 py-16 sm:px-8">
        <Principles />
        <Colors />
        <Typography />
        <Iconography />
        <ShapesMotion />
        <Primitives sample={sample} />
        <AstroComponents sample={sample} />
        <Section
          id="calendar"
          eyebrow="08 · Calendar"
          title="From the year down to the day"
          intro="Switch the zoom with the tabs. In the month view, tap a day to open it, or hover to preview. Days with an arch on top are the key days of the month."
        >
          <CalendarExplorer
            data={{
              year: 2027,
              month: 8,
              transits: sample.transits,
              days: sample.days,
              monthSummary: sample.monthSummary,
              weekSummary: sample.weekSummary,
              weekStart: sample.weekStart,
              yearBars: sample.yearBars,
              eclipses: sample.eclipses,
            }}
          />
        </Section>
        <Voice locale={locale} />
      </main>

      <footer className="border-t border-line py-10 text-center">
        <p className="eyebrow text-muted">Design system v0.1 · sample data from a fictional chart</p>
      </footer>
    </div>
  );
}

/* ================= HERO (oracle deck cover) ================= */

function Hero() {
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
        <span key={i} className={cn("pointer-events-none absolute", s.cls)} style={{ ["--i" as string]: i }}>
          {s.el}
        </span>
      ))}
      <div className="relative mx-auto flex max-w-6xl justify-center px-4 py-14 sm:py-20">
        <Portal
          className="w-full max-w-[400px] border-[var(--brand-cream)] text-[var(--brand-cream)] dark:border-ornament dark:text-ornament"
          innerClassName="border-[var(--brand-cream)] bg-[var(--brand-paper)] pb-12 pt-20 text-[var(--brand-night)] dark:border-ornament sm:pt-24"
        >
          <Eye size={42} className="mx-auto text-[var(--brand-cobalt)]" />
          <p className="eyebrow mt-4 text-[var(--brand-cobalt)]">Design system</p>
          <h1 className="display mt-4 text-[2rem] leading-[1.15] sm:text-[2.4rem]">
            Astrology
            <br />
            Planner
          </h1>
          <div className="my-6 flex items-center justify-center gap-3 text-[var(--brand-cobalt)]">
            <Sparkle size={12} className="animate-twinkle" />
            <Starburst size={18} />
            <Sparkle size={12} className="animate-twinkle" style={{ ["--i" as string]: 3 }} />
          </div>
          <p className="eyebrow text-[0.66rem] leading-relaxed">
            Brand, components
            <br />
            and usage patterns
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

/* ================= 01 PRINCIPLES ================= */

function Principles() {
  const ideas = [
    { icon: <Sparkle size={22} />, t: "Mystic stationery", d: "The app feels like an oracle deck, with peach paper, engraving blue and fine-line illustrations." },
    { icon: <Starburst size={22} />, t: "2D and vector", d: "Everything is drawn with fine strokes and solid color. The app uses no 3D, glass gradients or photos." },
    { icon: <Crescent size={22} />, t: "Portals and arches", d: "The arch frames the most important content on each screen, like the theme of the month or the transit of the day. Each screen has one portal." },
    { icon: <Eye size={22} />, t: "Gentle motion", d: "Stars twinkle, portals open and cards rise slowly. Nothing bounces or shakes on screen." },
  ];
  const never = [
    "Generic white cards with grey shadows and 8px corners",
    "Purple-to-pink startup gradients, glassmorphism, 3D icons",
    "Metric dashboards, pie charts, KPIs",
    "Productivity-app tone and hype",
  ];
  return (
    <Section id="principles" eyebrow="01 · Principles" title="An oracle deck" intro="Four ideas guide the visual decisions in the app. When a detail is unclear, come back here.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ideas.map((p, i) => (
          <OracleCard key={p.t} className="animate-rise" style={{ ["--i" as string]: i }}>
            <span className="text-primary">{p.icon}</span>
            <h3 className="display mt-4 text-base">{p.t}</h3>
            <p className="mt-2 text-muted">{p.d}</p>
          </OracleCard>
        ))}
      </div>
      <OracleCard tone="ink" className="mt-6" rays>
        <p className="eyebrow">Never</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {never.map((n) => (
            <li key={n} className="flex gap-3">
              <span aria-hidden className="mt-1 font-display text-sm">
                ✕
              </span>
              {n}
            </li>
          ))}
        </ul>
      </OracleCard>
    </Section>
  );
}

/* ================= 02 COLOR ================= */

const BRAND_SWATCHES = [
  { name: "Paper", hex: "#F6DECF", v: "--brand-paper", use: "Main background" },
  { name: "Cream", hex: "#FDF1E7", v: "--brand-cream", use: "Surfaces, cards" },
  { name: "Peach", hex: "#ECC6B0", v: "--brand-peach", use: "Sunken surface" },
  { name: "Night", hex: "#141B5C", v: "--brand-night", use: "Text, strokes, dark card" },
  { name: "Cobalt", hex: "#2340C4", v: "--brand-cobalt", use: "Primary action, highlight" },
  { name: "Cornflower", hex: "#6E9BE8", v: "--brand-cornflower", use: "Illustrated backgrounds, ornaments" },
  { name: "Lavender", hex: "#BBCDF5", v: "--brand-lavender", use: "Illustration fill" },
  { name: "Abyss", hex: "#0E1340", v: "--brand-abyss", use: "Dark mode background" },
];

function Colors() {
  return (
    <Section
      id="color"
      eyebrow="02 · Color"
      title="Palette"
      intro="The palette comes from the reference cards: the peach of the paper, the sky blue of the illustrations, night blue and cobalt. Components only use semantic tokens."
    >
      <Sub title="Brand colors">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {BRAND_SWATCHES.map((s, i) => (
            <div key={s.name} className="animate-rise" style={{ ["--i" as string]: i }}>
              <div className="portal aspect-[4/5] border border-line" style={{ background: `var(${s.v})` }} />
              <p className="display mt-2 text-sm">{s.name}</p>
              <p className="font-display text-xs tabular-nums text-muted">{s.hex}</p>
              <p className="text-sm italic text-muted">{s.use}</p>
            </div>
          ))}
        </div>
      </Sub>

      <Sub title="Transit nature (the color code of the app)" className="mt-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(
            [
              ["favorable", "Sage", "Trines and sextiles: support and flow."],
              ["tense", "Terracotta", "Squares and oppositions: friction that asks for action."],
              ["mixed", "Gold", "Conjunctions and quincunxes: it depends on the planet."],
              ["eclipse", "Amethyst", "Eclipses and nodes: turning points in a cycle."],
            ] as const
          ).map(([n, name, d]) => (
            <OracleCard key={n} pad="sm" frame={false} className={NATURE_STYLES[n].tinted}>
              <NatureBadge nature={n} />
              <p className="display mt-3 text-sm">{name}</p>
              <p className="text-sm text-ink/85">{d}</p>
            </OracleCard>
          ))}
        </div>
      </Sub>
      <p className="mt-4 max-w-3xl text-sm italic text-muted">
        Rule: every tinted surface sits at an OKLab distance of at least 0.06 from the background, so it never blends into the paper. Text on
        it is always night blue or the color&apos;s own &quot;ink&quot; tone (≥ 4.5:1), never the muted violet-grey.
      </p>

      <Sub title="Elements (sign glyphs)" className="mt-12">
        <div className="flex flex-wrap gap-3">
          {(["fire", "earth", "air", "water"] as const).map((el) => (
            <span key={el} className="flex items-center gap-3 rounded-full border border-line bg-surface px-4 py-2">
              <span className="flex gap-1 text-xl">
                {SIGN_ORDER.filter((s) => SIGNS[s].element === el).map((s) => (
                  <SignGlyph key={s} id={s} colored />
                ))}
              </span>
              <span className="eyebrow text-muted">{el}</span>
            </span>
          ))}
        </div>
      </Sub>

      <Sub title="Light and dark" className="mt-12">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="notched bg-[var(--brand-paper)] p-6 text-[var(--brand-night)]">
            <p className="eyebrow">Paper · light</p>
            <p className="mt-2">Peach background, night-blue text, cobalt actions. Text contrast 12:1.</p>
          </div>
          <div className="notched bg-[var(--brand-abyss)] p-6 text-[var(--brand-paper)]">
            <p className="eyebrow">Night · dark</p>
            <p className="mt-2">Inspired by the navy oracle card: abyss background, paper text, cornflower actions. Contrast 13:1.</p>
          </div>
        </div>
      </Sub>
    </Section>
  );
}

/* ================= 03 TYPE ================= */

function Typography() {
  return (
    <Section
      id="type"
      eyebrow="03 · Type"
      title="Two typefaces"
      intro="Titles and labels use a geometric typeface in uppercase, as on the cards. Reading text uses a serif. Astrological glyphs have their own font so they never render as emoji."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <OracleCard pad="lg">
          <p className="eyebrow text-primary">Display · Jost</p>
          <p className="display mt-4 text-4xl">The sky of 2027</p>
          <p className="display mt-3 text-xl">Transits of the month</p>
          <p className="eyebrow mt-4">Label · watch out</p>
          <p className="mt-5 text-sm text-muted">
            Titles: 700, uppercase, 0.08em tracking. Labels: 600, 11–12px, 0.18em tracking. Numbers and dates always use tabular figures.
          </p>
        </OracleCard>
        <OracleCard pad="lg">
          <p className="eyebrow text-primary">Reading · Crimson Pro</p>
          <p className="mt-4 text-2xl leading-snug">
            Jupiter crosses your Sun between October and April, and you tend to have <em>more drive</em> to show your work.
          </p>
          <p className="mt-4 leading-relaxed text-muted">
            Body text is 17px with 1.55 line height. Italics mark themes and secondary data. Interpretation text is never set in uppercase.
          </p>
        </OracleCard>
      </div>
      <OracleCard className="mt-6" pad="lg">
        <p className="eyebrow text-primary">Glyphs · Noto Sans Symbols</p>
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
        <p className="mt-4 text-sm text-muted">Type scale: 12 · 14 · 17 · 20 · 24 · 30 · 40 · 60.</p>
      </OracleCard>
    </Section>
  );
}

/* ================= 04 ICONS ================= */

function Iconography() {
  const phases = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875];
  const roles: [ReactNode, string, string, string][] = [
    [<Crystal key="c" size={16} />, "Crystal", "Positive impacts", "text-favorable"],
    [<Comet key="m" size={16} />, "Comet", "Negative impacts", "text-tense"],
    [<Eye key="e" size={16} />, "Eye", "Watch out", "text-mixed"],
    [<Key key="k" size={16} />, "Key", "Opportunities", "text-primary"],
    [<Constellation key="n" size={16} />, "Constellation", "Connections with the past", "text-eclipse"],
    [<Starburst key="b" size={16} />, "Sparkle", "Highlight, intensity", "text-primary"],
  ];
  return (
    <Section
      id="icons"
      eyebrow="04 · Icons"
      title="Fine line, 2D"
      intro="Ornaments use a 1.25px stroke, round caps and a single color. Each icon has a fixed role in the reading."
    >
      <Sub title="Ornaments">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-11">
          {Object.entries(ORNAMENTS).map(([name, Icon], i) => (
            <div
              key={name}
              className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-line bg-surface py-5 text-primary transition-transform duration-500 hover:-translate-y-1 animate-rise"
              style={{ ["--i" as string]: i }}
            >
              <Icon size={28} />
              <span className="eyebrow text-[0.55rem] text-muted">{name}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-3">
          {roles.map(([icon, n, use, tone]) => (
            <p key={n} className="flex items-center gap-2">
              <span className={tone}>{icon}</span>
              <span className="eyebrow text-[0.6rem]">{n}</span>
              <span className="italic text-muted">= {use}</span>
            </p>
          ))}
        </div>
      </Sub>

      <Sub title="Planets and points" className="mt-12">
        <div className="flex flex-wrap gap-2">
          {PLANET_IDS.map((p) => (
            <span key={p} className="flex min-w-24 flex-col items-center gap-1 rounded-b-[var(--radius-md)] rounded-t-full border border-line bg-surface px-3 pb-2 pt-4">
              <PlanetGlyph id={p} className="text-2xl" />
            </span>
          ))}
        </div>
      </Sub>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <Sub title="Signs">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {SIGN_ORDER.map((s) => (
              <span key={s} className="flex flex-col items-center gap-1 rounded-[var(--radius-md)] border border-line bg-surface py-3">
                <SignGlyph id={s} colored className="text-2xl" />
              </span>
            ))}
          </div>
        </Sub>
        <Sub title="Aspects">
          <div className="grid grid-cols-3 gap-2">
            {ASPECT_IDS.map((a) => (
              <span key={a} className="flex flex-col items-center gap-1 rounded-[var(--radius-md)] border border-line bg-surface py-3">
                <AspectGlyph id={a} className="text-2xl" />
              </span>
            ))}
          </div>
        </Sub>
      </div>

      <Sub title="Moon phases (southern hemisphere) and eclipses" className="mt-12">
        <div className="flex flex-wrap items-center gap-5 text-ink">
          {phases.map((p) => (
            <MoonPhase key={p} phase={p} size={40} />
          ))}
          <span className="mx-2 h-10 border-l border-line" />
          <MoonPhase phase={0} size={40} eclipse />
          <MoonPhase phase={0.5} size={40} eclipse />
          <EclipseMarker kind="solar" size={40} />
          <EclipseMarker kind="lunar" size={40} />
        </div>
        <p className="mt-3 text-sm italic text-muted">Hover a glyph to see its name in the active language.</p>
      </Sub>
    </Section>
  );
}

/* ================= 05 SHAPE & MOTION ================= */

function ShapesMotion() {
  return (
    <Section
      id="shape"
      eyebrow="05 · Shape & motion"
      title="Card, portal, sparkle"
      intro="The brand rests on three shapes. Motion is slow and stops when the system asks for reduced motion."
    >
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <OracleCard className="h-56" pad="lg" rays>
            <p className="eyebrow">Oracle card</p>
            <p className="mt-3 text-muted">Concave corners and an inner hairline. The default content surface.</p>
          </OracleCard>
          <p className="mt-2 text-sm italic text-muted">.notched + OracleCard</p>
        </div>
        <div>
          <Portal className="h-56 text-primary" innerClassName="flex items-end justify-center pb-6 text-ink">
            <p className="eyebrow">Portal</p>
          </Portal>
          <p className="mt-2 text-sm italic text-muted">Arch with a double hairline. It opens from the bottom up on entry.</p>
        </div>
        <div>
          <div className="relative h-56 overflow-hidden rounded-[var(--radius-lg)] bg-surface-ink text-ornament">
            <StarField count={18} seed={11} />
            <CornerRays size={90} className="absolute left-0 top-0 opacity-60" />
            <Crescent size={48} className="absolute bottom-6 right-6 animate-float" />
          </div>
          <p className="mt-2 text-sm italic text-muted">Twinkling star field and corner rays.</p>
        </div>
      </div>
      <OracleCard className="mt-6">
        <div className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Twinkle", "3.2s, stars and sparkles, staggered"],
            ["Open portal", "0.9s, revealed from the bottom up"],
            ["Rise", "0.7s plus 70ms per item, cards and lists"],
            ["Float", "5s, the moon and single ornaments"],
          ].map(([n, d]) => (
            <div key={n}>
              <p className="eyebrow">{n}</p>
              <p className="mt-1 text-muted">{d}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm italic text-muted">Default easing: cubic-bezier(0.22, 1, 0.36, 1). Radii: 6 · 12 · 20 · arch.</p>
      </OracleCard>
    </Section>
  );
}

/* ================= 06 PRIMITIVES ================= */

function Primitives({ sample }: { sample: SampleData }) {
  return (
    <Section id="primitives" eyebrow="06 · Primitives" title="Building blocks">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-10">
          <Sub title="Buttons">
            <div className="flex flex-wrap items-center gap-3">
              <Button>
                <Sparkle size={13} /> Primary
              </Button>
              <Button variant="ink">Ink</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <Button size="sm">Small</Button>
              <Button size="lg">Large</Button>
              <Button disabled>Disabled</Button>
            </div>
          </Sub>
          <Sub title="Badges and tags">
            <div className="flex flex-wrap gap-2">
              <NatureBadge nature="favorable" />
              <NatureBadge nature="tense" />
              <NatureBadge nature="mixed" />
              <NatureBadge nature="eclipse" />
              <Tag>9</Tag>
              <Tag>
                <SignGlyph id="leo" />
              </Tag>
              <Tag>×3</Tag>
            </div>
          </Sub>
          <Sub title="Tabs, tooltip and sheet">
            <OverlaysDemo sample={sample} />
          </Sub>
        </div>
        <Sub title="Birth details form">
          <OracleCard pad="lg">
            <BirthFormDemo cities={sample.cities} />
          </OracleCard>
        </Sub>
      </div>
    </Section>
  );
}

/* ================= 07 ASTRO COMPONENTS ================= */

function AstroComponents({ sample }: { sample: SampleData }) {
  return (
    <Section
      id="astro"
      eyebrow="07 · Astro components"
      title="The reading"
      intro="These components carry the interpretation. Every transit follows the same structure: formula, nature, intensity, period, the four reading blocks and the connections with its cycle."
    >
      <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <Sub title="Transit card (full)">
          <TransitCard t={sample.byId["jup-sun"]} />
        </Sub>
        <div className="space-y-10">
          <Sub title="Transit card (compact)">
            <CompactListDemo sample={sample} />
            <p className="mt-3 text-sm italic text-muted">
              Used in lists and summaries. It shows the title, the date and the intensity, and opens the full reading on tap.
            </p>
          </Sub>
          <Sub title="Intensity">
            <div className="flex flex-wrap gap-5">
              <IntensityMeter value={2} nature="favorable" />
              <IntensityMeter value={3} nature="mixed" />
              <IntensityMeter value={5} nature="tense" />
              <IntensityMeter value={4} nature="eclipse" />
            </div>
          </Sub>
          <Sub title="Cycle timeline (Leo–Aquarius eclipses)">
            <OracleCard>
              <CycleTimeline hits={sample.byId["eclipse-aug"].connections} nature="eclipse" />
            </OracleCard>
          </Sub>
        </div>
      </div>
      <Sub title="Natal chart" className="mt-14">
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

const VOICE_RULES: { t: string; d: string; ex: Record<Locale, string> }[] = [
  {
    t: "Bullets are full sentences",
    d: "Bullets let people scan the reading. Each one holds one idea, with a subject and a verb, in two lines at most.",
    ex: {
      en: "Deadlines and budgets tend to be planned too optimistically.",
      "pt-BR": "Prazos e orçamentos tendem a ser calculados com otimismo demais.",
    },
  },
  {
    t: "Context next to the date",
    d: "When the text mentions a moment, it says right there what happens in it. Nobody has to scroll back to the start of the paragraph.",
    ex: {
      en: "On April 14, Jupiter touches your Sun for the last time, and what you started in October tends to take hold.",
      "pt-BR": "Em 14 de abril, Júpiter toca o seu Sol pela última vez, e o que você começou em outubro tende a se firmar.",
    },
  },
  {
    t: "Tendency, never certainty",
    d: "The astrologer talks about what usually happens. Words like tends to, usually and may leave room for real life.",
    ex: {
      en: "Irritation and tiredness tend to show up more often.",
      "pt-BR": "Irritação e cansaço tendem a aparecer com mais frequência.",
    },
  },
  {
    t: "A concrete situation",
    d: "The text describes the situation where the transit shows up, with everyday examples.",
    ex: {
      en: "If there is a project with your name on it that you keep postponing, start it now.",
      "pt-BR": "Se existe um projeto com o seu nome que você vem adiando, comece agora.",
    },
  },
  {
    t: "No assumed gender",
    d: "The app does not know the reader's gender. Sentences are written so they work for anyone, which matters most in Portuguese.",
    ex: {
      en: "Tiredness and a sense of losing control are common in these days.",
      "pt-BR": "Cansaço e sensação de perder o controle são comuns nesses dias.",
    },
  },
  {
    t: "Technical terms, translated",
    d: "A house, aspect or retrograde always comes with what it means in the person's life.",
    ex: {
      en: "In your chart Mars sits in the 11th house, so the friction tends to show up in teams and groups.",
      "pt-BR": "No seu mapa, Marte está na casa 11, então as tensões tendem a aparecer em equipes e grupos.",
    },
  },
];

const BANNED = [
  "Corrective framing (“it’s not X, it’s Y”, “less X, more Y”)", // voice-ignore
  "A punchline closing the paragraph",
  "Paired antitheses and rhythm-only triplets",
  "A colon that reveals the conclusion",
  "Titles with a catchy subtitle",
  "Exclamations, emojis, “journey”, “unlock”", // voice-ignore
];

function Voice({ locale }: { locale: Locale }) {
  return (
    <Section
      id="voice"
      eyebrow="09 · Voice"
      title="How an astrologer writes"
      intro="App copy sounds like an experienced astrologer writing to a client she knows. She explains what she sees in the chart, gives dates and suggests what to do. The full guide is in docs/voice.md."
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {VOICE_RULES.map((r, i) => (
          <OracleCard key={r.t} className="animate-rise" style={{ ["--i" as string]: i }}>
            <h3 className="display text-sm">{r.t}</h3>
            <p className="mt-2 text-muted">{r.d}</p>
            <p className="mt-4 border-l-2 border-primary/50 pl-3 font-serif italic">{r.ex[locale]}</p>
          </OracleCard>
        ))}
      </div>
      <OracleCard tone="ink" className="mt-6">
        <p className="eyebrow">Patterns the app never uses</p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {BANNED.map((b) => (
            <li key={b} className="flex gap-3">
              <span aria-hidden className="mt-1 font-display text-sm">
                ✕
              </span>
              {b}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm italic opacity-80">Run npm run voice to scan the project copy for these patterns.</p>
      </OracleCard>
    </Section>
  );
}
