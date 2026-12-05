"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { CalendarData, TransitReading } from "@/lib/astro/types";
import { dayOfYear, fmtShort, isoOf, parseISO } from "@/lib/format";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { stagger } from "@/lib/motion";
import { Tooltip } from "@/components/ui/overlays";
import { Sparkle } from "@/components/ornaments/ornaments";
import { QueryLink } from "@/components/app/query-link";
import { transitDay } from "@/lib/routes";
import { TransitFormula } from "../glyphs";
import { EclipseMarker, IntensityMeter } from "../reading";
import type { CalendarTo } from "./shared";

/**
 * Share of the year (in %) a band needs to hold its glyphs, title and sparkles. The timeline is at least
 * 760px wide, where a title character takes about 0.8% and the glyphs and sparkles about 17%.
 */
const bandRoom = (title: string) => title.length * 0.8 + 17;

/**
 * The year as a timeline: each long transit is a band from its start to its end, with a sparkle on each exact
 * day and the eclipses above. A month opens that month in the calendar, a band its first exact day.
 */
export function YearTimeline({ year, bars, eclipses, to }: { year: number; bars: TransitReading[]; eclipses: CalendarData["eclipses"]; to: CalendarTo }) {
  const { t } = useI18n();
  const total = dayOfYear(`${year}-12-31`) + 1;
  const pos = (iso: string) => {
    const { y } = parseISO(iso);
    if (y < year) return 0;
    if (y > year) return 100;
    return (dayOfYear(iso) / total) * 100;
  };
  return (
    <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
      <div className="relative min-w-[760px]">
        {/* months */}
        <div className="grid grid-cols-12 border-b border-line-strong/60">
          {t.dates.monthsShort.map((m, i) => (
            <QueryLink
              key={m}
              href={to("month", isoOf(year, i + 1, 1))!}
              className="eyebrow border-l border-dashed border-line py-2 text-center text-[0.6rem] text-muted transition-colors first:border-l-0 hover:text-primary"
            >
              {m}
            </QueryLink>
          ))}
        </div>
        {/* eclipses */}
        <div className="relative h-10 border-b border-dashed border-line">
          {eclipses.map((e) => (
            <Tooltip key={e.date} content={`${fmtShort(t, e.date)} · ${e.label}`}>
              <span className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ left: `${pos(e.date)}%` }}>
                <EclipseMarker kind={e.kind} size={22} />
              </span>
            </Tooltip>
          ))}
        </div>
        {/* transit bands */}
        <div className="relative space-y-2.5 py-4">
          <div aria-hidden className="pointer-events-none absolute inset-0 grid grid-cols-12">
            {Array.from({ length: 12 }).map((_, i) => (
              <span key={i} className="border-l border-dashed border-line first:border-l-0" />
            ))}
          </div>
          {bars.map((tr, i) => {
            const a = pos(tr.start);
            const b = pos(tr.end);
            const width = Math.max(b - a, 3);
            // A short band cannot hold its title, so the title sits beside it, on the side with more room
            const outside = width < bandRoom(tr.title);
            const label = (
              <>
                <TransitFormula transiting={tr.transiting} aspect={tr.aspect} natal={tr.natal} nature={tr.nature} className="text-base" />
                <span className={cn("font-display text-xs font-medium", outside ? "whitespace-nowrap" : "truncate")}>{tr.title}</span>
              </>
            );
            return (
              <QueryLink
                key={tr.id}
                href={to("day", transitDay(tr, year))!}
                aria-label={t.reading.seeTransitInCalendar(tr.title)}
                className="group relative block h-12 w-full animate-rise text-left"
                style={stagger(i)}
              >
                <span
                  className={cn(
                    "absolute inset-y-0 flex items-center gap-2 overflow-hidden rounded-full border px-3 transition-shadow group-hover:shadow-card group-focus-visible:shadow-card",
                    NATURE_STYLES[tr.nature].band,
                    // Bands that continue past the year are cut flat on that side
                    parseISO(tr.start).y < year && "rounded-l-none border-l-0",
                    parseISO(tr.end).y > year && "rounded-r-none border-r-0",
                  )}
                  style={{ left: `${a}%`, width: `${width}%` }}
                >
                  {!outside && label}
                  {!outside && <IntensityMeter value={tr.intensity} nature={tr.nature} className="ml-auto hidden md:inline-flex" />}
                </span>
                {outside && (
                  <span
                    className="absolute inset-y-0 flex items-center gap-2 px-2"
                    style={a + width / 2 < 50 ? { left: `${a + width}%` } : { right: `${100 - a}%` }}
                  >
                    {label}
                    <IntensityMeter value={tr.intensity} nature={tr.nature} size={10} className="hidden md:inline-flex" />
                  </span>
                )}
                {tr.exact
                  .filter((d) => parseISO(d).y === year)
                  .map((d) => (
                    <Tooltip key={d} content={t.calendar.exactTooltip(fmtShort(t, d, true))}>
                      <span className={cn("absolute -top-1.5 -translate-x-1/2", NATURE_STYLES[tr.nature].text)} style={{ left: `${pos(d)}%` }}>
                        <Sparkle size={13} className="animate-twinkle" />
                      </span>
                    </Tooltip>
                  ))}
              </QueryLink>
            );
          })}
        </div>
      </div>
    </div>
  );
}
