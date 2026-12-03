import { DateTime } from "luxon";
import type { Dictionary } from "@/i18n/dictionaries";
import { ASPECTS, signOf, type PlanetId } from "@/lib/astro/symbols";
import { houseOf } from "@/lib/astro/houses";
import type { CycleHit, DayEntry, Lunation, PeriodSummary, TransitReading } from "@/lib/astro/types";
import type { CalendarData } from "@/components/astro/calendar";
import { fmtDayMonthYear } from "@/lib/format";
import type { ScoredTransit, YearForecast } from "./year";

/*
 * Turns a year's facts into what the plan page shows, in the reader's language. Until the LLM layer
 * (milestone 3) writes the readings, every text here is built from the facts: titles name the transit,
 * and the summary of the year states the profection, the solar return and the progressions.
 */

const KEY_TRANSITS = 10;
const MAX_CONNECTIONS = 6;
const HIGHLIGHT_INTENSITY = 4; // transits this strong mark their exact days
const LUNATION_HIGHLIGHT = 3; // a Moon on a natal point stands out from a lower intensity
const PHASE = { new: 0, firstQuarter: 0.25, full: 0.5, lastQuarter: 0.75 } as const;

export function planView(f: YearForecast, tz: string, t: Dictionary) {
  /** Civil date (yyyy-mm-dd) of an instant in the person's time zone: what a calendar in their life shows. */
  const civil = (d: Date) => DateTime.fromJSDate(d).setZone(tz).toISODate()!;
  const cusps = f.chart.cusps;
  const houseOfPoint = (id: PlanetId) => f.chart.points.find((p) => p.id === id)?.house;
  const status = (iso: string): CycleHit["status"] => (iso < `${f.year}-01-01` ? "past" : iso > `${f.year}-12-31` ? "future" : "current");

  const reading = ({ cycle, intensity, links }: ScoredTransit): TransitReading => {
    const exact = cycle.exact.map(civil);
    // The pass that anchors the transit: its first exact date in the year, or its nearest one outside it
    const anchor = exact.find((d) => d.startsWith(String(f.year))) ?? exact.find((d) => d > `${f.year}`) ?? exact.at(-1)!;
    const connections: CycleHit[] = [
      ...links.filter((l) => l.kind === "opening").map((l) => ({ date: civil(l.date), label: t.plan.links.opening })),
      ...exact.map((date, i) => ({ date, label: t.plan.links.pass(i + 1, exact.length) })),
      // Eclipses and Moons fill the remaining places, nearest to the transit first
      ...links
        .filter((l) => l.kind !== "opening")
        .map((l) => ({ date: civil(l.date), label: l.kind === "eclipse" ? t.plan.links.eclipse : t.plan.links.lunation }))
        .sort((a, b) => Math.abs(Date.parse(a.date) - Date.parse(anchor)) - Math.abs(Date.parse(b.date) - Date.parse(anchor))),
    ]
      .slice(0, MAX_CONNECTIONS)
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((h) => ({ ...h, status: status(h.date) }));
    return {
      id: cycle.id,
      transiting: cycle.transiting,
      aspect: cycle.aspect,
      natal: cycle.natal,
      sign: signOf(cycle.target),
      natalHouse: houseOfPoint(cycle.natal),
      nature: ASPECTS[cycle.aspect].nature,
      intensity,
      start: civil(cycle.start),
      end: civil(cycle.end),
      exact,
      title: t.plan.transitTitle(cycle.transiting, cycle.aspect, cycle.natal),
      summary: "",
      positives: [],
      negatives: [],
      attention: [],
      opportunities: [],
      connections,
    };
  };

  const transits = f.transits.map(reading);

  // Days: exact transits, Moons, stations and ingresses, each on its civil date
  const days = new Map<string, DayEntry>();
  const day = (date: string) => days.get(date) ?? days.set(date, { date, transitIds: [] }).get(date)!;
  const note = (date: string, text: string) => {
    const d = day(date);
    d.note = d.note ? `${d.note}. ${text}` : text;
  };
  for (const r of transits) {
    for (const date of r.exact.filter((d) => d.startsWith(String(f.year)))) {
      const d = day(date);
      d.transitIds.push(r.id);
      if (r.intensity >= HIGHLIGHT_INTENSITY) d.highlight = true;
    }
  }
  for (const l of f.lunations) {
    const lunation: Lunation = {
      date: civil(l.date),
      kind: l.kind,
      phase: PHASE[l.kind],
      longitude: l.longitude,
      eclipse: l.eclipse,
      natalHouse: cusps.length ? houseOf(l.longitude, cusps) : undefined,
      touches: l.touches ? t.plan.touches(l.touches) : undefined,
    };
    const d = day(lunation.date);
    d.lunation = lunation;
    if (l.eclipse || (l.intensity ?? 0) >= LUNATION_HIGHLIGHT) d.highlight = true;
  }
  for (const s of f.stations) note(civil(s.date), t.plan.station(s.body, s.kind));
  for (const i of f.ingresses) note(civil(i.date), t.plan.ingress(i.body, i.sign, i.retrograde));

  const eclipses = f.lunations
    .filter((l) => l.eclipse)
    .map((l) => {
      const [type, kind] = l.eclipse!.split("-") as ["solar" | "lunar", string];
      return { date: civil(l.date), label: t.plan.eclipseLabel(type, kind), kind: type };
    });

  const keyTransits = transits.slice(0, KEY_TRANSITS);
  const today = DateTime.now().setZone(tz);

  const summary: PeriodSummary = {
    title: String(f.year),
    theme: f.profection ? t.plan.yearTheme(f.profection.house, f.profection.lord) : t.plan.yearThemeNoTime,
    body: [
      f.solarReturn
        ? t.plan.solarReturn(fmtDayMonthYear(t, civil(f.solarReturn.date)), t.signs[signOf(f.solarReturn.ascendant)], f.solarReturn.angular)
        : t.plan.noTimeBody,
      f.progressed.length
        ? t.plan.progressions(f.progressed.map((p) => t.reading.transitLine(t.planets[p.progressed], p.aspect, t.planets[p.natal])))
        : "",
    ]
      .filter(Boolean)
      .join(" "),
    keyDates: keyTransits
      .flatMap((r) => {
        const date = r.exact.find((d) => d.startsWith(String(f.year)));
        return date ? [{ date, label: r.title, nature: r.nature }] : [];
      })
      .slice(0, 6)
      .sort((a, b) => a.date.localeCompare(b.date)),
    focus: [],
    avoid: [],
  };

  const calendar: CalendarData = {
    year: f.year,
    month: today.year === f.year ? today.month : 1,
    transits,
    days: [...days.values()],
    // The key transits of the year, laid out in the order they begin
    yearBars: [...keyTransits].sort((a, b) => a.start.localeCompare(b.start)),
    eclipses,
  };

  return { summary, keyTransits, calendar };
}
