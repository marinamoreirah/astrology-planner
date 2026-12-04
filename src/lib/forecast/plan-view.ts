import { DateTime } from "luxon";
import type { Dictionary } from "@/i18n/dictionaries";
import { ASPECTS, signOf, type PlanetId } from "@/lib/astro/symbols";
import { houseOf } from "@/lib/astro/houses";
import type { CalendarData, CycleHit, DayEntry, Lunation, PeriodSummary, TransitReading } from "@/lib/astro/types";
import { addDays, fmtRange, weekStartOf } from "@/lib/format";
import { KEY_TRANSITS } from "@/lib/plans";
import type { DaySummaryText, PeriodSummaryText, PeriodThemeText, TransitReadingText } from "@/lib/brain/schemas";
import type { ScoredTransit, YearForecast } from "./year";

/** Readings already written for this plan, looked up by the page on the server. */
export type StoredReadings = {
  transit: (id: string) => TransitReadingText | null;
  year: () => PeriodSummaryText | null;
  month: (month: number) => PeriodSummaryText | null;
  /** The short theme of one part of the year (0 before the birthday, 1 after). */
  period: (index: number) => PeriodThemeText | null;
  /** A week, by the ISO date of its Sunday. */
  week: (start: string) => PeriodSummaryText | null;
  day: (date: string) => DaySummaryText | null;
};

const NONE: StoredReadings = { transit: () => null, year: () => null, month: () => null, period: () => null, week: () => null, day: () => null };
const PERIOD_KEY_DATES = 4;

/*
 * Turns a year's facts into what the plan page shows, in the reader's language. Until the LLM layer
 * (milestone 3) writes the readings, every text here is built from the facts: titles name the transit,
 * and the summary of the year states the profection, the solar return and the progressions.
 */

const MAX_CONNECTIONS = 6;
const HIGHLIGHT_INTENSITY = 4; // transits this strong mark their exact days
const LUNATION_HIGHLIGHT = 3; // a Moon on a natal point stands out from a lower intensity
const PHASE = { new: 0, firstQuarter: 0.25, full: 0.5, lastQuarter: 0.75 } as const;

export function planView(f: YearForecast, tz: string, t: Dictionary, stored: StoredReadings = NONE) {
  /** Civil date (yyyy-mm-dd) of an instant in the person's time zone: what a calendar in their life shows. */
  const civil = (d: Date) => DateTime.fromJSDate(d).setZone(tz).toISODate()!;
  const cusps = f.chart.cusps;
  const houseOfPoint = (id: PlanetId) => f.chart.points.find((p) => p.id === id)?.house;
  const yearStart = `${f.year}-01-01`;
  const yearEnd = `${f.year}-12-31`;
  const inYear = (iso: string) => iso >= yearStart && iso <= yearEnd;
  const status = (iso: string): CycleHit["status"] => (iso < yearStart ? "past" : iso > yearEnd ? "future" : "current");

  const reading = ({ cycle, intensity, links }: ScoredTransit): TransitReading => {
    const exact = cycle.exact.map(civil);
    // The pass that anchors the transit: its first exact date in the year, or its nearest one outside it
    const anchor = exact.find(inYear) ?? exact.find((d) => d > yearEnd) ?? exact.at(-1)!;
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
      // The written parts come from the LLM once the reading exists; until then the card shows the facts
      summary: "",
      positives: [],
      negatives: [],
      attention: [],
      opportunities: [],
      ...stored.transit(cycle.id),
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
    for (const date of r.exact.filter(inYear)) {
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
  for (const c of f.contacts) {
    const date = civil(c.date);
    if (!inYear(date)) continue;
    const lord = f.periods.findLast((p) => p.from <= c.date)?.profection.lord;
    const d = day(date);
    d.contacts = [
      ...(d.contacts ?? []),
      { label: t.plan.transitTitle(c.transiting, c.aspect, c.natal), nature: ASPECTS[c.aspect].nature, lord: c.transiting === lord || c.natal === lord },
    ];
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

  // The year split at the birthday, as the portals show it: civil dates, the profection, the solar return in
  // force and the period's own theme once it is written (the profection's house until then)
  const periods = f.periods.map((p, index) => ({
    from: civil(p.from),
    // The last day of a period is the day before the birthday that starts the next
    until: p.until && addDays(civil(p.until), -1),
    house: p.profection.house,
    sign: p.profection.sign,
    lord: p.profection.lord,
    theme: stored.period(index)?.theme ?? t.plan.yearTheme(p.profection.house, p.profection.lord),
    solarReturn: p.solarReturn ? {
      date: civil(p.solarReturn.date),
      ascendant: signOf(p.solarReturn.ascendant),
      angular: p.solarReturn.angular,
    } : undefined,
  }));

  const yearReading = stored.year();
  const summary: PeriodSummary = {
    title: String(f.year),
    theme: yearReading?.theme ?? (periods[0] ? t.plan.yearTheme(periods[0].house, periods[0].lord) : t.plan.yearThemeNoTime),
    body:
      yearReading?.body ??
      [
        periods.length ? "" : t.plan.noTimeBody,
        f.progressed.length
          ? t.plan.progressions(f.progressed.map((p) => t.reading.transitLine(t.planets[p.progressed], p.aspect, t.planets[p.natal])))
          : "",
      ]
        .filter(Boolean)
        .join(" "),
    keyDates: [
      ...keyTransits
        .flatMap((r) => {
          const date = r.exact.find(inYear);
          return date ? [{ date, label: r.title, nature: r.nature }] : [];
        })
        .slice(0, 6),
      // The birthday that starts a new period changes the house and the lord of the year
      ...periods
        .filter((p) => inYear(p.from))
        .map((p) => ({ date: p.from, label: t.plan.profectionStarts(p.house, p.lord), nature: "mixed" as const })),
    ].sort((a, b) => a.date.localeCompare(b.date)),
    focus: yearReading?.focus ?? [],
    avoid: yearReading?.avoid ?? [],
  };

  /** Puts each piece of a summary's dated advice on its day: only days inside the period, whatever the model returned. */
  const placeAdvice = (reading: PeriodSummaryText, from: string, until: string) => {
    for (const advice of reading.days ?? []) {
      if (advice.date < from || advice.date > until || !inYear(advice.date)) continue;
      const d = day(advice.date);
      d.advice = [...(d.advice ?? []), advice.text];
    }
  };

  /** A month or week summary as the calendar shows it: the written text and key dates from the facts. */
  const periodSummary = (reading: PeriodSummaryText, title: string, from: string, until: string): PeriodSummary => {
    const inPeriod = (date: string) => date >= from && date <= until;
    return {
      title,
      theme: reading.theme,
      body: reading.body,
      keyDates: [
        ...transits.flatMap((r) => r.exact.filter(inPeriod).map((date) => ({ date, label: r.title, nature: r.nature }))),
        ...eclipses.filter((e) => inPeriod(e.date)).map((e) => ({ date: e.date, label: e.label, nature: "eclipse" as const })),
        // A New or Full Moon on a natal point marks its day too
        ...[...days.values()]
          .filter((d) => inPeriod(d.date) && d.lunation?.touches && !d.lunation.eclipse)
          .map((d) => ({ date: d.date, label: `${t.lunations[d.lunation!.kind]} · ${d.lunation!.touches}`, nature: "mixed" as const })),
      ]
        .slice(0, PERIOD_KEY_DATES)
        .sort((a, b) => a.date.localeCompare(b.date)),
      focus: reading.focus,
      avoid: reading.avoid,
    };
  };

  // Months, weeks and days get their written text once it exists
  const monthSummaries: Record<number, PeriodSummary> = {};
  for (let m = 1; m <= 12; m++) {
    const reading = stored.month(m);
    if (!reading) continue;
    const from = `${f.year}-${String(m).padStart(2, "0")}-01`;
    const until = DateTime.fromISO(from).endOf("month").toISODate()!;
    placeAdvice(reading, from, until);
    monthSummaries[m] = periodSummary(reading, `${t.dates.months[m - 1]} ${f.year}`, from, until);
  }
  const weekSummaries: Record<string, PeriodSummary> = {};
  for (let start = weekStartOf(yearStart); start <= yearEnd; start = addDays(start, 7)) {
    const reading = stored.week(start);
    if (!reading) continue;
    const until = addDays(start, 6);
    placeAdvice(reading, start, until);
    weekSummaries[start] = periodSummary(reading, fmtRange(t, start, until), start, until);
  }
  for (let date = yearStart; date <= yearEnd; date = addDays(date, 1)) {
    const summary = stored.day(date)?.summary;
    if (summary) day(date).summary = summary;
  }

  const calendar: CalendarData = {
    year: f.year,
    month: today.year === f.year ? today.month : 1,
    transits,
    days: [...days.values()],
    // The key transits of the year, laid out in the order they begin
    yearBars: [...keyTransits].sort((a, b) => a.start.localeCompare(b.start)),
    monthSummaries,
    weekSummaries,
    eclipses,
  };

  return { summary, keyTransits, calendar, periods, today: today.toISODate()! };
}
