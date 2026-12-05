"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { Dictionary } from "@/i18n/dictionaries";
import type { DayEntry, TransitReading } from "@/lib/astro/types";
import type { CalendarView } from "@/lib/routes";
import { fmtLong, parseISO } from "@/lib/format";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { NATURES } from "@/lib/astro/symbols";
import { Tooltip } from "@/components/ui/overlays";
import { Sparkle } from "@/components/ornaments/ornaments";
import { QueryLink } from "@/components/app/query-link";
import { GlossaryText } from "@/components/glossary/glossary-text";
import { MoonPhase } from "../moon-phase";
import { EclipseMarker } from "../reading";

/*
 * Pieces every view of the calendar shares: where a click leads, the day cell, the legend and a day's text.
 */

/** Where the calendar leads for a zoom and day, or undefined when that day has no plan (a year nobody planned). */
export type CalendarTo = (view: CalendarView, day: string) => string | undefined;

/** The calendar's lookups for one year's days and transits. */
export type CalendarIndex = { byDate: Record<string, DayEntry>; byId: Record<string, TransitReading> };

/** The transits exact on a day. */
export const transitsOn = (e: DayEntry | undefined, byId: CalendarIndex["byId"]) => (e?.transitIds ?? []).map((id) => byId[id]).filter(Boolean);

/** Whether a day has anything beyond the fast contacts every day has: a transit, a Moon phase, a note or a reading. */
export const eventful = (e: DayEntry | undefined, transits: TransitReading[]) =>
  transits.length > 0 || !!e?.lunation || !!e?.note || !!e?.summary || !!e?.advice?.length;

/** What happens on a day, in words: shown in the cell's tooltip and read out by screen readers. */
function dayEvents(t: Dictionary, e: DayEntry | undefined, transits: TransitReading[]) {
  return [
    e?.lunation ? `${e.lunation.eclipse ? `${t.eclipse.prefix} · ` : ""}${t.lunations[e.lunation.kind]}` : null,
    ...transits.map((tr) => tr.title),
    e?.note,
    ...(e?.advice ?? []),
  ].filter(Boolean) as string[];
}

/**
 * One day as a card: number, Moon phase or key-day sparkle, and a dot per transit. The month grid, the day's
 * week strip and the week list share it. With `href` it opens the day; without, it is a plain picture of the day
 * (inside the week row, which is a link already). `weekday` names the weekday where no column header does.
 */
export function DayCell({
  iso,
  index,
  selected,
  today,
  href,
  weekday,
  outside,
  className,
  style,
}: {
  iso: string;
  index: CalendarIndex;
  selected?: boolean;
  today?: boolean;
  href?: string;
  weekday?: boolean;
  /** Outside the plan's year: dimmed. */
  outside?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const { t } = useI18n();
  const e = index.byDate[iso];
  const ts = transitsOn(e, index.byId);
  const events = dayEvents(t, e, ts);
  const { d, weekday: wd } = parseISO(iso);
  const body = (
    <>
      {weekday && <span className={cn("eyebrow text-[0.5rem]", selected ? "opacity-75" : "text-muted")}>{t.dates.weekdaysShort[wd]}</span>}
      <span className={cn("font-display text-sm font-semibold tabular-nums md:text-base", e?.highlight && !selected && "text-primary")}>{d}</span>
      {e?.lunation ? (
        <MoonPhase phase={e.lunation.phase} eclipse={!!e.lunation.eclipse} size={20} label={t.lunations[e.lunation.kind]} />
      ) : e?.highlight ? (
        <Sparkle size={12} className="animate-twinkle text-primary" />
      ) : (
        <span className="h-5" />
      )}
      <span className="flex h-1.5 gap-0.5">
        {ts.slice(0, 3).map((tr) => (
          <span key={tr.id} className={cn("size-1.5 rounded-full md:size-2", NATURE_STYLES[tr.nature].fill)} />
        ))}
      </span>
      {today && <span aria-hidden className="absolute -bottom-1.5 left-1/2 h-0.5 w-3.5 -translate-x-1/2 rounded-full bg-primary" />}
    </>
  );
  const look = cn(
    "relative flex flex-col items-center justify-between rounded-md border p-1 pb-1.5 text-center",
    // Key days get the portal arch
    e?.highlight && "portal border-primary/70",
    selected ? "border-transparent bg-surface-ink text-on-surface-ink" : "border-line bg-surface",
    outside && "opacity-45",
    className,
  );
  if (!href)
    return (
      <span className={look} style={style}>
        {body}
      </span>
    );
  const cell = (
    <QueryLink
      href={href}
      aria-label={[fmtLong(t, iso), ...events].join(". ")}
      aria-current={selected ? "date" : undefined}
      style={style}
      className={cn(look, "animate-rise transition-all duration-300 hover:-translate-y-0.5 hover:border-line-strong/50 hover:shadow-card")}
    >
      {body}
    </QueryLink>
  );
  if (!events.length) return cell;
  return (
    <Tooltip
      content={
        <ul className="space-y-1">
          {events.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      }
    >
      {cell}
    </Tooltip>
  );
}

/** What the colors and marks of the calendar mean. An eclipse shows the marker it has on the calendar. */
export function Legend({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <div className={cn("flex flex-wrap items-center gap-3", className)}>
      {NATURES.map((n) => (
        <span key={n} className="eyebrow flex items-center gap-1.5 text-[0.58rem] text-muted">
          {n === "eclipse" ? <EclipseMarker kind="solar" size={12} /> : <span className={cn("size-1.5 rounded-full", NATURE_STYLES[n].fill)} />}
          {t.nature[n]}
        </span>
      ))}
    </div>
  );
}

/**
 * A day's text: its own summary once written, or until then what its week and month say about it. Both read
 * as the same plain text, since they answer the same question.
 */
export function DayText({ entry, className }: { entry?: DayEntry; className?: string }) {
  const lines = entry?.summary ? [entry.summary] : (entry?.advice ?? []);
  if (!lines.length) return null;
  return (
    <div className={cn("space-y-1.5", className)}>
      {lines.map((line) => (
        <p key={line} className="leading-relaxed">
          <GlossaryText>{line}</GlossaryText>
        </p>
      ))}
    </div>
  );
}
