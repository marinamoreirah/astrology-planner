"use client";

import { useState } from "react";
import { useI18n } from "@/i18n/provider";
import type { CalendarData, TransitReading } from "@/lib/astro/types";
import { calendarAt } from "@/lib/routes";
import { Segmented } from "@/components/ui/segmented";
import { TransitList } from "./transit-list";
import { YearTimeline } from "./calendar/year-timeline";

/**
 * The Year area's key transits, as a timeline of the year (the default) or as a list of cards. Both lead into
 * the calendar: a band or a month opens it there, and each card links to its exact day.
 */
export function KeyTransits({
  transits,
  calendar,
  calendarBase,
}: {
  transits: TransitReading[];
  calendar: Pick<CalendarData, "year" | "yearBars" | "eclipses">;
  calendarBase: string;
}) {
  const { t } = useI18n();
  const [view, setView] = useState<"timeline" | "list">("timeline");
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="eyebrow text-muted">{t.plan.keyTransits}</h2>
        <Segmented
          label={t.plan.keyTransits}
          options={[
            { value: "timeline", label: t.plan.asTimeline },
            { value: "list", label: t.plan.asList },
          ]}
          value={view}
          onChange={setView}
        />
      </div>
      {view === "timeline" ? (
        <YearTimeline year={calendar.year} bars={calendar.yearBars} eclipses={calendar.eclipses} to={(view, day) => calendarAt(calendarBase, view, day)} />
      ) : (
        <TransitList transits={transits} year={calendar.year} calendarBase={calendarBase} />
      )}
    </section>
  );
}
