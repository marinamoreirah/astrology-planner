import { weekStartOf } from "@/lib/format";
import { civilDate, daysOf, planYear } from "@/lib/forecast/dates";
import type { YearForecast } from "@/lib/forecast/year";
import { KEY_TRANSITS } from "@/lib/plans";
import type { ReadingJob } from "@/lib/readings/kinds";

/*
 * The fixed sample of the reading eval: the year, 2 transits, 2 months, 4 weeks and 14 days of one plan,
 * chosen from the forecast by rule, so every round of the eval reads the same readings. Days cover each
 * kind of day an astrologer would treat differently: an exact slow transit, a lunation, a station, a fast
 * planet triggering a slow story, a plain fast contact, and quiet days with only the Moon.
 */

export type SampleItem = { job: ReadingJob; why: string };

/** `n` items spread evenly over a list, in order. */
function spread<T>(items: T[], n: number): T[] {
  if (items.length <= n) return items;
  return Array.from({ length: n }, (_, i) => items[Math.floor(((i + 0.5) * items.length) / n)]);
}

export function pickSample(f: YearForecast, tz: string): SampleItem[] {
  const civil = (d: Date) => civilDate(d, tz);
  const inYear = planYear(f.year, tz).has;
  const key = f.transits.slice(0, KEY_TRANSITS);
  const top = key[0];
  const topExact = top.cycle.exact.filter(inYear).map(civil);

  // What happens on each day of the year
  const exactDays = new Set(key.flatMap((s) => s.cycle.exact.filter(inYear).map(civil)));
  const lunationDays = new Map(f.lunations.filter((l) => inYear(l.date)).map((l) => [civil(l.date), l]));
  const stationDays = new Set(f.stations.map((s) => civil(s.date)));
  const ingressDays = new Set(f.ingresses.map((s) => civil(s.date)));
  const fast = f.contacts.filter((c) => c.transiting !== "moon");
  const slowTargets = new Set(key.map((s) => s.cycle.natal));
  const triggerDays = new Set(fast.filter((c) => slowTargets.has(c.natal)).map((c) => civil(c.date)));
  const fastDays = new Set(fast.map((c) => civil(c.date)));
  const busy = (d: string) => exactDays.has(d) || lunationDays.has(d) || stationDays.has(d) || ingressDays.has(d) || fastDays.has(d);
  const days = daysOf(f.year);

  const picked = new Map<string, string>();
  const take = (dates: string[], n: number, why: string) =>
    spread(
      dates.filter((d) => !picked.has(d)),
      n,
    ).forEach((d) => picked.set(d, why));
  take(days.filter((d) => exactDays.has(d)), 3, "a key transit is exact");
  take(days.filter((d) => lunationDays.get(d)?.eclipse || lunationDays.get(d)?.touches), 1, "an eclipse or a lunation on a natal point");
  take(days.filter((d) => ["new", "full"].includes(lunationDays.get(d)?.kind ?? "") && !lunationDays.get(d)?.touches), 1, "a New or Full Moon touching nothing");
  take(days.filter((d) => stationDays.has(d)), 1, "a planet stations");
  take(days.filter((d) => triggerDays.has(d) && !exactDays.has(d)), 3, "a fast planet touches a point a key transit touches");
  take(days.filter((d) => fastDays.has(d) && !triggerDays.has(d) && !exactDays.has(d) && !lunationDays.has(d)), 1, "a fast planet's contact only");
  take(days.filter((d) => !busy(d)), 4, "a quiet day: only the Moon");

  // Months: the one where the strongest transit perfects, and the one with fewest exact key passes
  const monthOf = (d: string) => Number(d.slice(5, 7));
  const exactPerMonth = Array.from({ length: 12 }, (_, i) => [...exactDays].filter((d) => monthOf(d) === i + 1).length);
  const busyMonth = topExact.length ? monthOf(topExact[0]) : 1;
  const quietMonth = exactPerMonth.map((n, i) => ({ n, m: i + 1 })).filter((x) => x.m !== busyMonth).sort((a, b) => a.n - b.n)[0].m;

  // Weeks: the strongest transit's first pass, the first eclipse, the first station, and a quiet stretch
  const weeks = new Map<string, string>();
  const addWeek = (date: string | undefined, why: string) => {
    if (date && !weeks.has(weekStartOf(date))) weeks.set(weekStartOf(date), why);
  };
  // The middle one of each kind, so the weeks spread over the year
  const middle = (dates: string[]) => spread(dates, 1)[0];
  addWeek(topExact[0], "the strongest transit's pass");
  addWeek(middle(days.filter((d) => lunationDays.get(d)?.eclipse)), "an eclipse");
  addWeek(middle(days.filter((d) => stationDays.has(d))), "a station");
  addWeek(middle(days.filter((d) => !busy(d) && weekStartOf(d) >= `${f.year}-01-01`)), "a quiet stretch");
  for (const month of [3, 10, 12]) if (weeks.size < 4) addWeek(`${f.year}-${String(month).padStart(2, "0")}-15`, "filler");

  return [
    { job: { kind: "year" }, why: "the year" },
    ...key.slice(0, 2).map((s, i) => ({ job: { kind: "transit" as const, ref: s.cycle.id }, why: i === 0 ? "the strongest transit" : "the second transit" })),
    { job: { kind: "month", month: busyMonth }, why: "the month the strongest transit perfects" },
    { job: { kind: "month", month: quietMonth }, why: "the month with fewest exact key passes" },
    ...[...weeks].slice(0, 4).sort(([a], [b]) => a.localeCompare(b)).map(([start, why]) => ({ job: { kind: "week" as const, start }, why })),
    ...[...picked].sort(([a], [b]) => a.localeCompare(b)).map(([date, why]) => ({ job: { kind: "day" as const, date }, why })),
  ];
}
