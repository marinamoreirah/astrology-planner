"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { addDays, fmtLong, fmtRange, isoOf, parseISO, weekStartOf } from "@/lib/format";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { stagger } from "@/lib/motion";
import { QueryLink } from "@/components/app/query-link";
import { EclipseMarker } from "../reading";
import { TransitList } from "../transit-list";
import { DayCell, transitsOn, type CalendarIndex, type CalendarTo } from "./shared";

/** The days of a month, padded to whole weeks: null before the 1st and after the last day. */
function monthWeeks(year: number, month: number) {
  const first = parseISO(isoOf(year, month, 1)).weekday;
  const length = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length }, (_, i) => isoOf(year, month, i + 1))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7) as (string | null)[]);
}

/** The key transits active during a month, as the Year area lists them: each card opens its reading or its day. */
export function MonthTransits({ ids, index, year, calendarBase }: { ids: string[]; index: CalendarIndex; year: number; calendarBase: string }) {
  const { t } = useI18n();
  if (!ids.length) return null;
  return (
    <section className="space-y-4">
      <h2 className="eyebrow text-muted">{t.calendar.activeThisMonth}</h2>
      <TransitList transits={ids.map((id) => index.byId[id])} year={year} calendarBase={calendarBase} />
    </section>
  );
}

/** A month as a grid of day cards. On wider screens an arrow beside each row opens that week. */
export function MonthGrid({
  year,
  month,
  index,
  selected,
  today,
  to,
}: {
  year: number;
  month: number;
  index: CalendarIndex;
  selected?: string;
  today?: string;
  to: CalendarTo;
}) {
  const { t } = useI18n();
  const selectedWeek = selected && weekStartOf(selected);
  return (
    <div className="grid grid-cols-7 gap-1 md:grid-cols-[1.5rem_repeat(7,minmax(0,1fr))] md:gap-2">
      <span aria-hidden className="hidden md:block" />
      {t.dates.weekdaysShort.map((w) => (
        <div key={w} className="eyebrow pb-1 text-center text-[0.6rem] text-muted">
          {w}
        </div>
      ))}
      {monthWeeks(year, month).map((days) => {
        const start = weekStartOf(days.find(Boolean)!);
        const label = t.calendar.openWeek(fmtRange(t, start, addDays(start, 6)));
        const href = to("week", start < isoOf(year, 1, 1) ? isoOf(year, 1, 1) : start);
        return [
          href ? (
            <QueryLink
              key={`w${start}`}
              href={href}
              aria-label={label}
              title={label}
              className={cn(
                "hidden place-items-center rounded-md text-faint transition-colors hover:bg-sky-soft/40 hover:text-primary md:grid",
                start === selectedWeek && "bg-sky-soft/40 text-primary",
              )}
            >
              <ChevronRight className="size-3.5" />
            </QueryLink>
          ) : (
            <span key={`w${start}`} aria-hidden className="hidden md:block" />
          ),
          ...days.map((iso, i) =>
            iso ? (
              <DayCell
                key={iso}
                iso={iso}
                index={index}
                selected={iso === selected}
                today={iso === today}
                href={to("day", iso)}
                style={stagger(i)}
                className="aspect-[4/5] md:aspect-auto md:h-[88px] md:p-2"
              />
            ) : (
              <span key={`${start}-${i}`} aria-hidden />
            ),
          ),
        ];
      })}
    </div>
  );
}

/**
 * The twelve months of a year as small grids: each month's name opens it, each day opens the day. Every day here
 * belongs to the plan's year, so `to` always has a page for it.
 */
export function YearMonths({ year, index, selected, to }: { year: number; index: CalendarIndex; selected: string; to: CalendarTo }) {
  const { t } = useI18n();
  const current = parseISO(selected).m;
  return (
    <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
      {t.dates.months.map((name, i) => {
        const month = i + 1;
        return (
          <section
            key={name}
            aria-label={name}
            style={stagger(i % 4)}
            className={cn("animate-rise rounded-md border bg-surface p-2.5 transition-shadow hover:shadow-card", month === current ? "border-line-strong" : "border-line")}
          >
            <QueryLink href={to("month", isoOf(year, month, 1))!} className="group mb-1.5 flex items-baseline justify-between">
              <span className="display text-xs group-hover:text-primary">{name}</span>
              <ChevronRight className="size-3 text-faint group-hover:text-primary" aria-hidden />
            </QueryLink>
            <div className="grid grid-cols-7 gap-px text-center">
              {t.dates.weekdaysShort.map((w) => (
                <span key={w} aria-hidden className="font-display text-[0.45rem] text-faint">
                  {w.slice(0, 1)}
                </span>
              ))}
              {monthWeeks(year, month)
                .flat()
                .map((iso, k) => (iso ? <MiniDay key={iso} iso={iso} index={index} selected={iso === selected} href={to("day", iso)!} /> : <span key={k} />))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

/** A day in a small month: an eclipse shows its marker under the number, otherwise the day's first transit shows its dot. */
function MiniDay({ iso, index, selected, href }: { iso: string; index: CalendarIndex; selected: boolean; href: string }) {
  const { t } = useI18n();
  const e = index.byDate[iso];
  const first = transitsOn(e, index.byId)[0];
  return (
    <QueryLink
      href={href}
      aria-label={fmtLong(t, iso)}
      aria-current={selected ? "date" : undefined}
      className={cn(
        "relative rounded-sm pb-3 pt-0.5 font-display text-[0.62rem] tabular-nums transition-colors hover:bg-sky-soft/45 hover:text-ink",
        selected ? "bg-surface-ink text-on-surface-ink" : e?.highlight ? "font-bold text-primary" : first || e?.lunation ? "font-semibold text-ink" : "text-muted",
      )}
    >
      {parseISO(iso).d}
      {e?.lunation?.eclipse ? (
        <EclipseMarker kind={e.lunation.eclipse.startsWith("solar") ? "solar" : "lunar"} size={11} className="absolute bottom-0 left-1/2 -translate-x-1/2" />
      ) : (
        first && <span className={cn("absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full", NATURE_STYLES[first.nature].fill)} />
      )}
    </QueryLink>
  );
}
