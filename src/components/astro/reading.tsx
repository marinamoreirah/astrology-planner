"use client";

import { useId, type CSSProperties, type ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { CycleHit, PeriodSummary, TransitReading } from "@/lib/astro/types";
import type { Nature, PlanetId } from "@/lib/astro/symbols";
import { fmtRange, fmtShort } from "@/lib/format";
import type { ReadingJob } from "@/lib/readings/kinds";
import { NatureBadge } from "@/components/ui/badge";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { ArchMedallion, OracleCard, Portal } from "@/components/ui/card";
import { Comet, Constellation, Crystal, Eye, Key, Sparkle, r3 } from "@/components/ornaments/ornaments";
import { PlanetGlyph, TransitFormula } from "./glyphs";
import { stagger } from "@/lib/motion";
import { useWriteReading } from "@/components/readings/plan-readings";
import { Button } from "@/components/ui/button";
import { GlossaryText } from "@/components/glossary/glossary-text";
import { QueryLink } from "@/components/app/query-link";
import { calendarAt, transitDay } from "@/lib/routes";

/* ---------------- Intensity: five sparkles ---------------- */

export function IntensityMeter({
  value,
  nature,
  className,
  size = 13,
}: {
  value: number;
  nature: Nature;
  className?: string;
  size?: number;
}) {
  const { t } = useI18n();
  return (
    <span className={cn("inline-flex items-center gap-0.5", NATURE_STYLES[nature].text, className)} aria-label={t.reading.intensity(value)} role="img">
      {Array.from({ length: 5 }).map((_, i) => (
        <Sparkle key={i} size={size} className={cn("transition-opacity", i < value ? "opacity-100" : "opacity-20")} />
      ))}
    </span>
  );
}

/* ---------------- Medallion: the transiting planet inside a tinted arch ---------------- */

/** Arch tinted by the transit's nature. Decorative: the card title already names the planet. */
export function TransitMedallion({ planet, nature, size = "md" }: { planet: PlanetId; nature: Nature; size?: "xs" | "sm" | "md" }) {
  return (
    <ArchMedallion size={size} className={NATURE_STYLES[nature].tinted}>
      <PlanetGlyph id={planet} title={false} />
      {size === "md" && <Sparkle size={9} className="absolute right-1.5 top-4 animate-twinkle" />}
    </ArchMedallion>
  );
}

/* ---------------- Cycle timeline: past → now → future ---------------- */

export function CycleTimeline({ hits, nature = "mixed", className }: { hits: CycleHit[]; nature?: Nature; className?: string }) {
  const { t } = useI18n();
  if (!hits.length) return null;
  return (
    <ol className={cn("relative grid gap-4", className)} style={{ gridTemplateColumns: `repeat(${hits.length}, minmax(0,1fr))` }}>
      <span
        aria-hidden
        className="absolute left-[calc(50%/var(--n))] right-[calc(50%/var(--n))] top-[9px] border-t border-dashed border-line-strong/50"
        style={{ ["--n" as string]: hits.length }}
      />
      {hits.map((h, i) => (
        <li key={i} className="relative flex flex-col items-center text-center animate-rise" style={stagger(i)}>
          <span
            className={cn(
              "relative z-10 grid size-[19px] place-items-center rounded-full border",
              h.status === "past" && "border-line-strong/60 bg-bg",
              h.status === "current" && cn("animate-pulse-ring border-transparent text-bg", NATURE_STYLES[nature].fill),
              h.status === "future" && "border-dashed border-line-strong/60 bg-bg",
            )}
          >
            {h.status === "current" ? <Sparkle size={11} /> : h.status === "past" ? <span className="size-1.5 rounded-full bg-line-strong/70" /> : null}
          </span>
          <span className={cn("mt-2 eyebrow text-[0.6rem] tabular-nums", h.status === "current" ? "text-ink" : "text-muted")}>
            {fmtShort(t, h.date, true)}
          </span>
          <span className={cn("mt-0.5 text-[0.85rem] leading-snug", h.status === "current" ? "text-ink" : "text-muted", h.status === "future" && "italic")}>
            {h.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

/* ---------------- Reading block with icon ---------------- */

function ReadingBlock({ icon, title, items, tone }: { icon: ReactNode; title: string; items: string[]; tone: string }) {
  if (!items.length) return null;
  return (
    <section>
      <h4 className={cn("eyebrow flex items-center gap-2", tone)}>
        {icon}
        {title}
      </h4>
      <ul className="mt-2 space-y-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex gap-2.5 leading-snug">
            <span aria-hidden className={cn("mt-[0.55em] size-1 shrink-0 rounded-full bg-current opacity-60", tone)} />
            <span>
              <GlossaryText>{it}</GlossaryText>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------------- TransitCard: the full transit card ---------------- */

export function TransitCard({ t: transit, className, style }: { t: TransitReading; className?: string; style?: CSSProperties }) {
  const { t } = useI18n();
  return (
    <OracleCard className={cn("animate-rise", className)} style={style} pad="md">
      <div className="flex flex-col-reverse items-start justify-between gap-3 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <TransitMedallion planet={transit.transiting} nature={transit.nature} size="md" />
          <div className="min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 text-muted">
              <TransitFormula
                transiting={transit.transiting}
                aspect={transit.aspect}
                natal={transit.natal}
                nature={transit.nature}
                className="text-[0.95rem] text-ink"
              />
              <span className="eyebrow text-[0.6rem]">
                {t.reading.transitLine(t.planets[transit.transiting], transit.aspect, t.planets[transit.natal], transit.natalHouse)}
              </span>
            </p>
            <h3 className="mt-1 font-display text-lg font-semibold leading-tight">{transit.title}</h3>
          </div>
        </div>
        <div className="flex flex-row items-center gap-3 sm:flex-col sm:items-end sm:gap-1.5">
          <NatureBadge nature={transit.nature} />
          <IntensityMeter value={transit.intensity} nature={transit.nature} />
        </div>
      </div>

      <TransitDetails t={transit} className="mt-3" />
    </OracleCard>
  );
}

/** The body of a reading: period, summary, the four reading blocks and the cycle. Shared by the card and the modal. */
export function TransitDetails({ t: transit, className }: { t: TransitReading; className?: string }) {
  const { t } = useI18n();
  return (
    <div className={className}>
      <p className="text-sm tabular-nums text-muted">
        {t.reading.periodLine(
          fmtRange(t, transit.start, transit.end),
          transit.exact.map((d) => fmtShort(t, d)).join(", "),
          t.signs[transit.sign],
        )}
      </p>

      {transit.summary ? (
        <p className="mt-4 text-[1.08rem] leading-relaxed">
          <GlossaryText>{transit.summary}</GlossaryText>
        </p>
      ) : (
        <WriteReadingButton jobs={[{ kind: "transit", ref: transit.id }]} className="mt-4" />
      )}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <ReadingBlock icon={<Crystal size={15} />} title={t.reading.positives} items={transit.positives} tone="text-favorable" />
        <ReadingBlock icon={<Comet size={15} />} title={t.reading.negatives} items={transit.negatives} tone="text-tense" />
        <ReadingBlock icon={<Eye size={15} />} title={t.reading.attention} items={transit.attention} tone="text-mixed" />
        <ReadingBlock icon={<Key size={15} />} title={t.reading.opportunities} items={transit.opportunities} tone="text-primary" />
      </div>
      {transit.connections.length > 0 && (
        <div className="mt-6 border-t border-dashed border-line pt-5">
          <h4 className="eyebrow mb-4 flex items-center gap-2 text-eclipse">
            <Constellation size={15} /> {t.reading.connections}
          </h4>
          <CycleTimeline hits={transit.connections} nature={transit.nature} />
        </div>
      )}
      {transit.summary && <WriteReadingButton jobs={[{ kind: "transit", ref: transit.id }]} again className="mt-5" />}
    </div>
  );
}

/**
 * Inside a plan, writes the readings in `jobs`, or writes them again when `again`. Outside a plan, as in the
 * design system, it renders nothing. While a reading is written again, the current text stays on screen until
 * the new one is saved.
 */
export function WriteReadingButton({
  jobs,
  again = false,
  label: idle,
  quiet = false,
  className,
}: {
  jobs: ReadingJob[];
  again?: boolean;
  /** Names what the button writes ("the week's summary"); a single transit reading is the default. */
  label?: string;
  /** Without a border, for buttons repeated down a list. */
  quiet?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const writer = useWriteReading();
  if (!writer) return null;
  const writing = writer.state === "writing";
  const label = again ? { idle: t.readings.rewrite, busy: t.readings.rewriting } : { idle: idle ?? t.readings.writeOne, busy: t.readings.writing };
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      <Button variant={again || quiet ? "ghost" : "outline"} size="sm" disabled={writing} onClick={() => writer.write(jobs, { regenerate: again })}>
        <Sparkle size={11} className={writing ? "animate-spin-slow" : undefined} />
        {writing ? label.busy : label.idle}
      </Button>
      {writer.state === "failed" && <p className="text-sm text-tense">{t.readings.oneFailed}</p>}
    </div>
  );
}

/* ---------------- TransitCardCompact: lists and summaries ---------------- */
/*
 * Hierarchy: 1) title  2) when (exact date in the planned year + end date)  3) weight (medallion color + sparkles).
 * The formula, house and sign live in the full reading, which `onOpen` shows; `calendarBase` adds a link to the
 * first exact day in the calendar.
 */

export function TransitCardCompact({
  t: transit,
  className,
  style,
  onOpen,
  calendarBase,
  year = 2027,
  dense,
}: {
  t: TransitReading;
  className?: string;
  style?: CSSProperties;
  onOpen?: () => void;
  calendarBase?: string;
  year?: number;
  /** Smaller type and medallion, for a narrow column beside a reading. */
  dense?: boolean;
}) {
  const { t } = useI18n();
  // The exact date that matters is the first one inside the planned year
  const nextExact = transit.exact.find((d) => d.startsWith(String(year))) ?? transit.exact[0];
  const action = "eyebrow inline-flex items-center gap-1 text-[0.6rem] text-primary underline-offset-4 hover:underline";
  return (
    <OracleCard pad="sm" className={cn("animate-rise", dense && "p-3", className)} style={style}>
      <div className={cn("flex items-center", dense ? "gap-3" : "gap-4")}>
        {/* Weight in one block: medallion color = nature, sparkles = intensity */}
        <div className="flex shrink-0 flex-col items-center gap-1.5">
          <TransitMedallion planet={transit.transiting} nature={transit.nature} size={dense ? "xs" : "sm"} />
          <IntensityMeter value={transit.intensity} nature={transit.nature} size={dense ? 7 : 8} className="gap-px" />
          <span className="sr-only">{t.nature[transit.nature]}</span>
        </div>

        <div className="min-w-0 flex-1">
          <h3 className={cn("font-display font-semibold leading-snug", dense ? "text-[0.9rem]" : "text-[1.02rem]")}>{transit.title}</h3>
          <p className={cn("mt-1 tabular-nums text-muted", dense ? "text-xs" : "text-sm")}>
            {t.reading.exactOn} <span className="font-semibold text-ink">{fmtShort(t, nextExact, true)}</span>
            <span aria-hidden> · </span>
            <span className="whitespace-nowrap">
              {t.reading.until} {fmtShort(t, transit.end, true)}
            </span>
          </p>
          {(onOpen || calendarBase) && (
            <div className={cn("flex flex-wrap gap-y-1", dense ? "mt-1.5 gap-x-4" : "mt-2 gap-x-5")}>
              {onOpen && (
                <button type="button" onClick={onOpen} className={action}>
                  {t.reading.openReading} <ChevronRight className="size-3" aria-hidden />
                </button>
              )}
              {calendarBase && (
                <QueryLink href={calendarAt(calendarBase, "day", transitDay(transit, year))} className={action}>
                  {t.reading.seeInCalendar} <ChevronRight className="size-3" aria-hidden />
                </QueryLink>
              )}
            </div>
          )}
        </div>
      </div>
    </OracleCard>
  );
}

/* ---------------- Period summary (year / month / week) inside a portal ---------------- */

/**
 * A period's summary: its portal beside the reading. `portal` replaces the default portal (the year's periods);
 * `rewrite` lists the readings behind a written summary, so it can offer to write them again. Before the summary
 * is written, the portal says so and offers `write` instead. With `calendarBase`, each key date opens its day.
 */
export function PeriodSummaryCard({
  s,
  level,
  portal,
  aside,
  rewrite,
  write,
  calendarBase,
}: {
  s?: PeriodSummary;
  level: "year" | "month" | "week";
  portal?: ReactNode;
  /** Shown under the portal, beside the reading on wide screens and after it on a phone. */
  aside?: ReactNode;
  rewrite?: ReadingJob[];
  write?: ReadingJob[];
  calendarBase?: string;
}) {
  const { t } = useI18n();
  return (
    // The reading spans both rows, so the aside sits right under the portal however long the reading is
    <div className="grid gap-6 lg:grid-cols-[minmax(260px,340px)_1fr] lg:grid-rows-[auto_1fr] lg:items-start">
      {portal ?? (
        <div className="relative mx-auto w-full max-w-[340px] text-primary">
          <Portal stars={{ count: 12 }} innerClassName="flex min-h-[340px] flex-col items-center justify-center gap-3">
            <Eye size={30} className="text-ornament" />
            <p className="eyebrow text-muted">{t.summary[level]}</p>
            {s ? (
              <>
                <h3 className="display text-2xl text-ink">{s.title}</h3>
                <p className="font-serif text-xl italic text-primary">{s.theme}</p>
              </>
            ) : (
              <>
                <p className="font-serif italic text-muted">{t.summary.missing[level]}</p>
                {write && <WriteReadingButton jobs={write} label={t.summary.write[level]} />}
              </>
            )}
          </Portal>
        </div>
      )}
      {s && (
        <OracleCard className="animate-rise lg:row-span-2">
          {s.body && (
            <p className="mb-6 text-[1.08rem] leading-relaxed">
              <GlossaryText>{s.body}</GlossaryText>
            </p>
          )}
          {s.keyDates.length > 0 && (
            <>
              <h4 className="eyebrow text-muted">{t.summary.keyDates}</h4>
              <ul className="mt-2 divide-y divide-dashed divide-line">
                {s.keyDates.map((k) => {
                  const line = (
                    <>
                      <span className={cn("size-2 shrink-0 rounded-full", NATURE_STYLES[k.nature].fill)} />
                      <span className="eyebrow w-14 shrink-0 text-[0.64rem] tabular-nums">{fmtShort(t, k.date)}</span>
                      <span className="leading-snug">{k.label}</span>
                    </>
                  );
                  return (
                    <li key={k.date + k.label}>
                      {calendarBase ? (
                        <QueryLink href={calendarAt(calendarBase, "day", k.date)} className="group flex items-center gap-3 py-2 hover:text-primary">
                          {line}
                          <ChevronRight className="ml-auto size-3.5 shrink-0 text-faint group-hover:text-primary" aria-hidden />
                        </QueryLink>
                      ) : (
                        <div className="flex items-center gap-3 py-2">{line}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <ReadingBlock icon={<Key size={15} />} title={t.summary.focus} items={s.focus} tone="text-favorable" />
            <ReadingBlock icon={<Eye size={15} />} title={t.summary.avoid} items={s.avoid} tone="text-tense" />
          </div>
          {rewrite && <WriteReadingButton jobs={rewrite} again className="mt-5" />}
        </OracleCard>
      )}
      {aside && <div className="lg:col-start-1">{aside}</div>}
    </div>
  );
}

/* ---------------- Eclipse marker ---------------- */

export function EclipseMarker({ kind, size = 22, className }: { kind: "solar" | "lunar"; size?: number; className?: string }) {
  const { t } = useI18n();
  const clip = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={cn("shrink-0 text-eclipse", className)}
      role="img"
      aria-label={kind === "solar" ? t.eclipse.solar : t.eclipse.lunar}
    >
      {kind === "solar" ? (
        <>
          <g className="animate-spin-slow" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round">
            {Array.from({ length: 12 }).map((_, i) => {
              const a = (i * Math.PI) / 6;
              return (
                <line
                  key={i}
                  x1={r3(12 + 8 * Math.cos(a))}
                  y1={r3(12 + 8 * Math.sin(a))}
                  x2={r3(12 + 11 * Math.cos(a))}
                  y2={r3(12 + 11 * Math.sin(a))}
                />
              );
            })}
          </g>
          <circle cx="12" cy="12" r="6" fill="var(--eclipse-disc)" stroke="currentColor" strokeWidth="1.2" />
        </>
      ) : (
        <>
          <clipPath id={clip}>
            <circle cx="12" cy="12" r="8" />
          </clipPath>
          <circle cx="12" cy="12" r="8" fill="var(--moon-lit)" />
          <circle cx="15.5" cy="10" r="7" fill="currentColor" opacity="0.6" clipPath={`url(#${clip})`} />
          <circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" strokeWidth="1.2" />
        </>
      )}
    </svg>
  );
}
