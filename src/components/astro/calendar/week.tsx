"use client";

import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { PeriodSummary } from "@/lib/astro/types";
import { addDays, parseISO } from "@/lib/format";
import { stagger } from "@/lib/motion";
import { QueryLink } from "@/components/app/query-link";
import { GlossaryOff } from "@/components/glossary/glossary-text";
import { TransitFormula } from "../glyphs";
import { LunationChip } from "../moon-phase";
import { WriteReadingButton } from "@/components/readings/write-reading-button";
import { PeriodSummaryCard } from "../period-summary";
import { DayCell, DayText, eventful, transitsOn, type CalendarIndex, type CalendarTo } from "./shared";

/** The days of the week starting on `start`. */
const weekDays = (start: string) => Array.from({ length: 7 }, (_, i) => addDays(start, i));

/**
 * The week's summary (or its portal offering to write it), and one button to write the summary of every day of
 * the week that still lacks one. Only days of the plan's year can have one.
 */
export function WeekSummary({
  start,
  summary,
  index,
  year,
  calendarBase,
}: {
  start: string;
  summary?: PeriodSummary;
  index: CalendarIndex;
  year: number;
  calendarBase: string;
}) {
  const { t } = useI18n();
  const missingDays = weekDays(start)
    .filter((date) => parseISO(date).y === year && !index.byDate[date]?.summary)
    .map((date) => ({ kind: "day" as const, date }));
  return (
    <div className="space-y-4">
      <PeriodSummaryCard
        s={summary}
        level="week"
        write={[{ kind: "week", start }]}
        rewrite={summary ? [{ kind: "week", start }] : undefined}
        calendarBase={calendarBase}
      />
      {missingDays.length > 0 && <WriteReadingButton jobs={missingDays} label={t.calendar.writeWeekDays} />}
    </div>
  );
}

/** The seven days of a week, each with what happens on it and its text. A row opens its day. */
export function WeekList({ start, year, index, selected, today, to }: { start: string; year: number; index: CalendarIndex; selected: string; today?: string; to: CalendarTo }) {
  const { t } = useI18n();
  return (
    <ol className="divide-y divide-dashed divide-line overflow-hidden rounded-lg border border-line bg-surface">
      {weekDays(start).map((iso, i) => {
        const e = index.byDate[iso];
        const ts = transitsOn(e, index.byId);
        const inYear = parseISO(iso).y === year;
        const href = to("day", iso);
        const row = (
          <>
            <DayCell iso={iso} index={index} selected={iso === selected} today={iso === today} weekday className="h-20 w-13 shrink-0 justify-start gap-0.5" />
            <div className="min-w-0 flex-1 space-y-1.5 pt-1">
              {e?.lunation && <LunationChip lunation={e.lunation} />}
              {ts.map((tr) => (
                <div key={tr.id} className="flex items-center gap-2.5">
                  <TransitFormula transiting={tr.transiting} aspect={tr.aspect} natal={tr.natal} nature={tr.nature} className="text-base" />
                  <span className="truncate leading-snug">{tr.title}</span>
                </div>
              ))}
              {e?.note && <p className="text-sm italic text-muted">{e.note}</p>}
              {/* The whole row is a link, which cannot hold the terms' own buttons; the day view highlights them */}
              <GlossaryOff>
                <DayText entry={e} className="pt-1" />
              </GlossaryOff>
              {!eventful(e, ts) && <p className="text-sm italic text-faint">{t.calendar.quietWeekday}</p>}
            </div>
            {href && <ChevronRight className="mt-3 size-4 shrink-0 text-faint" aria-hidden />}
          </>
        );
        const look = cn("flex w-full items-start gap-4 px-4 py-4 text-left sm:px-6", !inYear && "opacity-50");
        return (
          <li key={iso} className="animate-rise" style={stagger(i)}>
            {href ? (
              <QueryLink href={href} className={cn(look, "transition-colors hover:bg-sky-soft/25", iso === selected && "bg-sky-soft/30 shadow-[inset_3px_0_0_var(--primary)]")}>
                {row}
              </QueryLink>
            ) : (
              <div className={look}>{row}</div>
            )}
            {/* Outside the row: a link cannot hold a button */}
            {!e?.summary && inYear && (
              <WriteReadingButton jobs={[{ kind: "day", date: iso }]} label={t.calendar.writeDay} quiet className="-mt-2 pb-3 pl-[5.25rem] sm:pl-[5.75rem]" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
