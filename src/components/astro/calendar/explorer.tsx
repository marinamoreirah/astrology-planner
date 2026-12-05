"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useI18n } from "@/i18n/provider";
import type { Dictionary } from "@/i18n/dictionaries";
import type { CalendarData } from "@/lib/astro/types";
import { addDays, fmtLong, fmtRange, isoOf, parseISO, weekStartOf } from "@/lib/format";
import { calendarAt, readCalendarParams, stepDay, type CalendarView } from "@/lib/routes";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/overlays";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/segmented";
import { StepTitle } from "@/components/app/step-title";
import { QueryLink, useNavigate } from "@/components/app/query-link";
import { PeriodSummaryCard } from "../reading";
import { DayDetail, WeekStrip } from "./day";
import { MonthGrid, MonthTransits, YearMonths } from "./month";
import { Legend, type CalendarIndex, type CalendarTo } from "./shared";
import { WeekList, WeekSummary } from "./week";
import { YearTimeline } from "./year-timeline";

/*
 * The calendar of a planned year, zooming from the year to a month, a week and a day. The zoom and the chosen
 * day live in the URL (`base?view=month&day=2027-03-10`), so the browser's back button steps back through them
 * and a day can be shared. Every view centres on the chosen day: the month holding it, its week, the day itself.
 */

type Props = {
  data: CalendarData;
  /** This calendar's path; the URL's query holds the zoom and day. */
  base: string;
  /** Today in the person's time zone; it gets a mark and a button when it falls in the year. */
  today?: string;
  /** The calendar paths of the person's other planned years, by year, so the arrows can cross into them. */
  otherYears?: Record<number, string>;
};

/** Reads the URL, so it needs a Suspense boundary above it. */
export function CalendarExplorer({ data, base, today, otherYears = {} }: Props) {
  const { t } = useI18n();
  const navigate = useNavigate();
  const { year } = data;
  const todayInYear = today && parseISO(today).y === year ? today : undefined;
  const { view, day } = readCalendarParams(useSearchParams(), year, todayInYear ?? isoOf(year, data.month, 1));
  const index: CalendarIndex = useMemo(
    () => ({ byId: Object.fromEntries(data.transits.map((tr) => [tr.id, tr])), byDate: Object.fromEntries(data.days.map((d) => [d.date, d])) }),
    [data.transits, data.days],
  );
  const to: CalendarTo = (v, d) => {
    const y = parseISO(d).y;
    const path = y === year ? base : otherYears[y];
    return path && calendarAt(path, v, d);
  };
  const prev = to(view, stepDay(view, day, -1));
  const next = to(view, stepDay(view, day, 1));

  // The keyboard's side arrows do what the bar's arrows do, unless focus is in a field or on the zoom tabs
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.altKey || e.ctrlKey || e.metaKey || target.closest("input, textarea, select, [role=tablist], [role=dialog]")) return;
      const href = e.key === "ArrowLeft" ? prev : e.key === "ArrowRight" ? next : undefined;
      if (!href) return;
      e.preventDefault();
      navigate(href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, navigate]);

  const start = weekStartOf(day);
  const { m: month } = parseISO(day);
  const todayButton = (variant: "outline" | "ghost") =>
    todayInYear && (
      <Button asChild variant={variant} size="sm" aria-disabled={day === todayInYear} className="aria-disabled:pointer-events-none aria-disabled:opacity-45">
        <QueryLink href={calendarAt(base, view, todayInYear)}>{t.calendar.today}</QueryLink>
      </Button>
    );

  return (
    <Tabs value={view} onValueChange={(v) => navigate(to(v as CalendarView, day)!)}>
      {/* Where you are and how to move: sticks under the person's bar while the view scrolls */}
      <div className="sticky top-[var(--calendar-top)] z-10 -mt-4 space-y-2 bg-bg pt-3">
        <StepTitle
          title={periodTitle(t, view, day)}
          prev={{ href: prev, label: t.calendar.prev[view] }}
          next={{ href: next, label: t.calendar.next[view] }}
        >
          {todayButton("outline")}
        </StepTitle>
        <div className="relative">
          <TabsList>
            {(["year", "month", "week", "day"] as const).map((v) => (
              <TabsTrigger key={v} value={v} className="px-3 md:px-5">
                {t.calendar[v]}
              </TabsTrigger>
            ))}
          </TabsList>
          {/* On a phone the title row has no room for Today, so it sits at the end of the tabs */}
          <div className="absolute bottom-2 right-0 md:hidden">{todayButton("ghost")}</div>
        </div>
      </div>

      <TabsContent value="year">
        <YearView data={data} index={index} day={day} to={to} />
      </TabsContent>

      <TabsContent value="month" className="space-y-8">
        <PeriodSummaryCard
          s={data.monthSummaries?.[month]}
          level="month"
          write={[{ kind: "month", month }]}
          rewrite={data.monthSummaries?.[month] && [{ kind: "month", month }]}
          calendarBase={base}
          aside={data.monthTransits[month].length > 0 && <MonthTransits ids={data.monthTransits[month]} index={index} year={year} calendarBase={base} />}
        />
        <div className="space-y-3">
          <Legend />
          <MonthGrid year={year} month={month} index={index} selected={day} today={todayInYear} to={to} />
        </div>
      </TabsContent>

      <TabsContent value="week" className="space-y-8">
        <WeekSummary start={start} summary={data.weekSummaries?.[start]} index={index} year={year} calendarBase={base} />
        <WeekList start={start} year={year} index={index} selected={day} today={todayInYear} to={to} />
      </TabsContent>

      <TabsContent value="day" className="space-y-8">
        <DayDetail iso={day} year={year} index={index} />
        <WeekStrip iso={day} year={year} index={index} today={todayInYear} to={to} />
      </TabsContent>
    </Tabs>
  );
}

/** The year at a glance: the long transits as a timeline, or the twelve months as small calendars. */
function YearView({ data, index, day, to }: { data: CalendarData; index: CalendarIndex; day: string; to: CalendarTo }) {
  const { t } = useI18n();
  const [shape, setShape] = useState<"timeline" | "months">("timeline");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label={t.calendar.year}
          options={[
            { value: "timeline", label: t.plan.asTimeline },
            { value: "months", label: t.calendar.asMonths },
          ]}
          value={shape}
          onChange={setShape}
        />
        {shape === "months" && <Legend />}
      </div>
      {shape === "timeline" ? (
        <YearTimeline year={data.year} bars={data.yearBars} eclipses={data.eclipses} to={to} />
      ) : (
        <YearMonths year={data.year} index={index} selected={day} to={to} />
      )}
    </div>
  );
}

/** The bar's title: the year, the month, the week's range or the day. */
function periodTitle(t: Dictionary, view: CalendarView, day: string) {
  const { y, m } = parseISO(day);
  if (view === "year") return String(y);
  if (view === "month") return `${t.dates.months[m - 1]} ${y}`;
  if (view === "week") return fmtRange(t, weekStartOf(day), addDays(weekStartOf(day), 6));
  return fmtLong(t, day);
}
