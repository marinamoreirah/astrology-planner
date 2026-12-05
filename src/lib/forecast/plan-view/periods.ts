import { signOf } from "@/lib/astro/symbols";
import type { PeriodSummary, TransitReading } from "@/lib/astro/types";
import { addDays } from "@/lib/format";
import type { ViewContext } from "./context";

/** Key transits the year's summary lists, by their first exact date in the year. */
const YEAR_KEY_DATES = 6;

/**
 * The year split at the birthday, as the portals show it: civil dates, the profection, the solar return in force
 * and the period's own theme once it is written (the profection's house and lord until then).
 */
export const yearPeriods = ({ f, t, stored, civil }: ViewContext) =>
  f.periods.map((p, index) => ({
    from: civil(p.from),
    // The last day of a period is the day before the birthday that starts the next
    until: p.until && addDays(civil(p.until), -1),
    house: p.profection.house,
    sign: p.profection.sign,
    lord: p.profection.lord,
    theme: stored.period(index)?.theme ?? t.plan.yearTheme(p.profection.house, p.profection.lord),
    solarReturn: p.solarReturn
      ? { date: civil(p.solarReturn.date), ascendant: signOf(p.solarReturn.ascendant), angular: p.solarReturn.angular }
      : undefined,
  }));

type PlanPeriod = ReturnType<typeof yearPeriods>[number];

/** The year's summary: the written reading once it exists, else the facts (profection, progressions), with its key dates. */
export function yearSummary({ f, t, stored, inYear }: ViewContext, keyTransits: TransitReading[], periods: PlanPeriod[]): PeriodSummary {
  const reading = stored.year();
  const facts = [
    periods.length ? "" : t.plan.noTimeBody,
    f.progressed.length
      ? t.plan.progressions(f.progressed.map((p) => t.reading.transitLine(t.planets[p.progressed], p.aspect, t.planets[p.natal])))
      : "",
  ];
  return {
    title: String(f.year),
    theme: reading?.theme ?? (periods[0] ? t.plan.yearTheme(periods[0].house, periods[0].lord) : t.plan.yearThemeNoTime),
    body: reading?.body ?? facts.filter(Boolean).join(" "),
    keyDates: [
      ...keyTransits
        .flatMap((r) => {
          const date = r.exact.find(inYear);
          return date ? [{ date, label: r.title, nature: r.nature }] : [];
        })
        .slice(0, YEAR_KEY_DATES),
      // The birthday that starts a new period changes the house and the lord of the year
      ...periods
        .filter((p) => inYear(p.from))
        .map((p) => ({ date: p.from, label: t.plan.profectionStarts(p.house, p.lord), nature: "mixed" as const })),
    ].sort((a, b) => a.date.localeCompare(b.date)),
    focus: reading?.focus ?? [],
    avoid: reading?.avoid ?? [],
  };
}
