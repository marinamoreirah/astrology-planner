"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { CalendarData, DayEntry, PeriodSummary, TransitReading } from "@/lib/astro/types";
import { addDays, dayOfYear, fmtDayMonthYear, fmtLong, fmtShort, isoOf, parseISO, weekStartOf } from "@/lib/format";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { NATURES } from "@/lib/astro/symbols";
import { Tabs, TabsContent, TabsList, TabsTrigger, Tooltip } from "@/components/ui/overlays";
import { Portal } from "@/components/ui/card";
import { Sparkle } from "@/components/ornaments/ornaments";
import { TransitFormula } from "./glyphs";
import { LunationChip, MoonPhase } from "./moon-phase";
import { EclipseMarker, IntensityMeter, PeriodSummaryCard, TransitCard, WriteReadingButton } from "./reading";
import { stagger } from "@/lib/motion";
import { useReadingModal } from "./transit-list";

type Zoom = "year" | "month" | "week" | "day";


/** Calendar with zoom levels year → month → week → day. The selected day drives every view. */
export function CalendarExplorer({ data }: { data: CalendarData }) {
  const { t } = useI18n();
  const [zoom, setZoom] = useState<Zoom>("month");
  const [selected, setSelected] = useState(isoOf(data.year, data.month, 1));
  const byId = useMemo(() => Object.fromEntries(data.transits.map((tr) => [tr.id, tr])), [data.transits]);
  const byDate = useMemo(() => Object.fromEntries(data.days.map((d) => [d.date, d])), [data.days]);

  const { m: month } = parseISO(selected);
  const weekStart = weekStartOf(selected);
  const yearStart = isoOf(data.year, 1, 1);
  const yearEnd = isoOf(data.year, 12, 31);

  const open = (iso: string, level: Zoom) => {
    setSelected(iso);
    setZoom(level);
  };

  return (
    <Tabs value={zoom} onValueChange={(v) => setZoom(v as Zoom)}>
      <TabsList className="overflow-x-auto">
        <TabsTrigger value="year">{t.calendar.year}</TabsTrigger>
        <TabsTrigger value="month">{t.calendar.month}</TabsTrigger>
        <TabsTrigger value="week">{t.calendar.week}</TabsTrigger>
        <TabsTrigger value="day">{t.calendar.day}</TabsTrigger>
      </TabsList>

      <TabsContent value="year">
        <YearTimeline
          year={data.year}
          bars={data.yearBars}
          eclipses={data.eclipses}
          onPickMonth={(m) => open(isoOf(data.year, m, 1), "month")}
        />
      </TabsContent>

      <TabsContent value="month" className="space-y-8">
        {data.monthSummaries?.[month] && <PeriodSummaryCard s={data.monthSummaries[month]} level="month" rewrite={[{ kind: "month", month }]} />}
        <MonthGrid year={data.year} month={month} byDate={byDate} byId={byId} selected={selected} onPick={(iso) => open(iso, "day")} />
      </TabsContent>

      <TabsContent value="week" className="space-y-8">
        <WeekSummary start={weekStart} summary={data.weekSummaries?.[weekStart]} byDate={byDate} year={data.year} />
        <WeekList start={weekStart} year={data.year} byDate={byDate} byId={byId} onPick={(iso) => open(iso, "day")} />
      </TabsContent>

      <TabsContent value="day">
        <DayDetail
          iso={selected}
          year={data.year}
          entry={byDate[selected]}
          byId={byId}
          onShift={(delta) => {
            const next = addDays(selected, delta);
            if (next >= yearStart && next <= yearEnd) setSelected(next);
          }}
        />
      </TabsContent>
    </Tabs>
  );
}

/* ---------------- MONTH ---------------- */

export function MonthGrid({
  year,
  month,
  byDate,
  byId,
  selected,
  onPick,
}: {
  year: number;
  month: number;
  byDate: Record<string, DayEntry>;
  byId: Record<string, TransitReading>;
  selected?: string;
  onPick?: (iso: string) => void;
}) {
  const { t } = useI18n();
  const first = parseISO(isoOf(year, month, 1)).weekday;
  const days = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells = [...Array(first).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="display text-xl">
          {t.dates.months[month - 1]} <span className="text-muted">{year}</span>
        </h3>
        <Legend />
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-2">
        {t.dates.weekdaysShort.map((w) => (
          <div key={w} className="eyebrow pb-1 text-center text-[0.6rem] text-muted">
            {w}
          </div>
        ))}
        {cells.map((d, i) => {
          if (d === null) return <div key={`e${i}`} />;
          const iso = isoOf(year, month, d);
          const e = byDate[iso];
          const ts = (e?.transitIds ?? []).map((id) => byId[id]).filter(Boolean);
          const isSel = iso === selected;
          // What happens on the day: shown in the tooltip and read out by screen readers
          const events = [
            e?.lunation ? `${e.lunation.eclipse ? `${t.eclipse.prefix} · ` : ""}${t.lunations[e.lunation.kind]}` : null,
            ...ts.map((tr) => tr.title),
            e?.note,
            ...(e?.advice ?? []),
          ].filter(Boolean) as string[];
          const cell = (
            <button
              key={iso}
              onClick={() => onPick?.(iso)}
              aria-label={[fmtLong(t, iso), ...events].join(". ")}
              aria-current={isSel ? "date" : undefined}
              style={stagger(i % 7)}
              className={cn(
                "group relative flex aspect-[4/5] flex-col items-center justify-between rounded-md border p-1 pb-1.5 text-center transition-all duration-300 sm:aspect-auto sm:h-[92px] sm:p-2",
                "hover:-translate-y-0.5 hover:border-line-strong/50 hover:shadow-card",
                // Key days of the month get the portal arch
                e?.highlight && "portal border-primary/70",
                isSel ? "border-transparent bg-surface-ink text-on-surface-ink" : "border-line bg-surface",
              )}
            >
              <span className={cn("font-display text-sm font-semibold tabular-nums sm:text-base", e?.highlight && !isSel && "text-primary")}>
                {d}
              </span>
              {e?.lunation ? (
                <MoonPhase
                  phase={e.lunation.phase}
                  eclipse={!!e.lunation.eclipse}
                  size={18}
                  className="sm:size-[26px]"
                  label={t.lunations[e.lunation.kind]}
                />
              ) : e?.highlight ? (
                <Sparkle size={12} className="animate-twinkle text-primary" />
              ) : (
                <span className="h-[18px]" />
              )}
              <span className="flex h-1.5 gap-0.5">
                {ts.slice(0, 3).map((tr) => (
                  <span key={tr.id} className={cn("size-1.5 rounded-full sm:size-2", NATURE_STYLES[tr.nature].fill)} />
                ))}
              </span>
            </button>
          );
          if (!events.length) return cell;
          return (
            <Tooltip
              key={iso}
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
        })}
      </div>
    </div>
  );
}

function Legend() {
  const { t } = useI18n();
  return (
    <div className="hidden flex-wrap items-center gap-3 sm:flex">
      {NATURES.map((n) => (
        <span key={n} className="eyebrow flex items-center gap-1.5 text-[0.58rem] text-muted">
          <span className={cn("size-1.5 rounded-full", NATURE_STYLES[n].fill)} />
          {t.nature[n]}
        </span>
      ))}
    </div>
  );
}

/* ---------------- WEEK ---------------- */

/**
 * The week's summary card, or the buttons to write it; and one button to write the summary of every day of the
 * week that still lacks one (days of the plan's year only).
 */
function WeekSummary({ start, summary, byDate, year }: { start: string; summary?: PeriodSummary; byDate: Record<string, DayEntry>; year: number }) {
  const { t } = useI18n();
  const missingDays = Array.from({ length: 7 }, (_, i) => addDays(start, i))
    .filter((date) => parseISO(date).y === year && !byDate[date]?.summary)
    .map((date) => ({ kind: "day" as const, date }));
  return (
    <>
      {summary && <PeriodSummaryCard s={summary} level="week" rewrite={[{ kind: "week", start }]} />}
      <div className="flex flex-wrap gap-3">
        {!summary && <WriteReadingButton jobs={[{ kind: "week", start }]} label={t.calendar.writeWeek} />}
        {missingDays.length > 0 && <WriteReadingButton jobs={missingDays} label={t.calendar.writeWeekDays} />}
      </div>
    </>
  );
}

/** Whether a day has anything beyond the fast contacts every day has: a transit, a Moon phase, a note or a reading. */
const eventful = (e: DayEntry | undefined, transits: TransitReading[]) =>
  transits.length > 0 || !!e?.lunation || !!e?.note || !!e?.summary || !!e?.advice?.length;

/**
 * A day's written summary. Until the day has one, the advice its month and week tie to it stands in; once the
 * day is written, that advice would only repeat it.
 */
function DayText({ entry, className }: { entry?: DayEntry; className?: string }) {
  const { t } = useI18n();
  if (!entry?.summary && !entry?.advice?.length) return null;
  return (
    <div className={cn("space-y-2", className)}>
      {entry.summary && <p className="leading-relaxed">{entry.summary}</p>}
      {!entry.summary && entry.advice?.length ? (
        <div>
          <p className="eyebrow text-[0.58rem] text-primary">{t.calendar.advice}</p>
          <ul className="mt-1 space-y-1">
            {entry.advice.map((a) => (
              <li key={a} className="flex gap-2 text-sm leading-snug">
                <Sparkle size={9} className="mt-[0.35em] shrink-0 text-primary" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

export function WeekList({
  start,
  year,
  byDate,
  byId,
  onPick,
}: {
  start: string;
  /** The plan's year: only its days can get a written summary. */
  year: number;
  byDate: Record<string, DayEntry>;
  byId: Record<string, TransitReading>;
  onPick?: (iso: string) => void;
}) {
  const { t } = useI18n();
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  return (
    <ol className="divide-y divide-dashed divide-line overflow-hidden rounded-lg border border-line bg-surface">
      {days.map((iso, i) => {
        const e = byDate[iso];
        const ts = (e?.transitIds ?? []).map((id) => byId[id]).filter(Boolean);
        const { d, weekday } = parseISO(iso);
        return (
          <li key={iso} className="animate-rise" style={stagger(i)}>
            <button
              onClick={() => onPick?.(iso)}
              className="flex w-full items-start gap-4 px-4 py-4 text-left transition-colors hover:bg-sky-soft/25 sm:px-6"
            >
              <div className={cn("portal grid w-12 shrink-0 place-items-center border pb-1 pt-2", e?.highlight ? "border-primary text-primary" : "border-line")}>
                <span className="eyebrow text-[0.55rem] text-muted">{t.dates.weekdaysShort[weekday]}</span>
                <span className="font-display text-xl font-semibold tabular-nums">{d}</span>
              </div>
              <div className="min-w-0 flex-1 space-y-1.5 pt-1">
                {e?.lunation && <LunationChip lunation={e.lunation} />}
                {ts.map((tr) => (
                  <div key={tr.id} className="flex items-center gap-2.5">
                    <TransitFormula transiting={tr.transiting} aspect={tr.aspect} natal={tr.natal} nature={tr.nature} className="text-base" />
                    <span className="truncate leading-snug">{tr.title}</span>
                  </div>
                ))}
                {e?.note && <p className="text-sm italic text-muted">{e.note}</p>}
                <DayText entry={e} className="pt-1" />
                {!eventful(e, ts) && <p className="text-sm italic text-faint">{t.calendar.quietWeekday}</p>}
              </div>
              <ChevronRight className="mt-3 size-4 shrink-0 text-faint" />
            </button>
            {/* Outside the row: a button cannot hold another button */}
            {!e?.summary && parseISO(iso).y === year && (
              <WriteReadingButton jobs={[{ kind: "day", date: iso }]} label={t.calendar.writeDay} quiet className="-mt-2 pb-3 pl-[4.5rem] sm:pl-[5rem]" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- DAY ---------------- */

export function DayDetail({
  iso,
  year,
  entry,
  byId,
  onShift,
}: {
  iso: string;
  /** The plan's year: only its days can get a written summary. */
  year?: number;
  entry?: DayEntry;
  byId: Record<string, TransitReading>;
  onShift?: (delta: number) => void;
}) {
  const { t } = useI18n();
  const ts = (entry?.transitIds ?? []).map((id) => byId[id]).filter(Boolean);
  const { d, weekday } = parseISO(iso);
  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="mx-auto w-full max-w-[300px] lg:sticky lg:top-6 lg:self-start">
        <Portal key={iso} stars={{ count: 10, seed: d }} className="text-primary" innerClassName="flex flex-col items-center gap-2">
          <span className="eyebrow text-muted">{t.dates.weekdays[weekday]}</span>
          <span className="display text-6xl text-ink">{d}</span>
          <span className="font-serif italic text-muted">{fmtDayMonthYear(t, iso)}</span>
          {entry?.lunation && (
            <div className="mt-3 flex flex-col items-center gap-2 text-ink">
              <MoonPhase phase={entry.lunation.phase} size={56} eclipse={!!entry.lunation.eclipse} className="animate-float" />
              <span className="eyebrow text-[0.62rem]">
                {entry.lunation.eclipse ? `${t.eclipse.prefix} · ` : ""}
                {t.lunations[entry.lunation.kind]}
              </span>
              {entry.lunation.touches && (
                <span className="text-sm italic text-muted">
                  {entry.lunation.natalHouse ? `${t.calendar.house(entry.lunation.natalHouse)} · ` : ""}
                  {entry.lunation.touches}
                </span>
              )}
            </div>
          )}
        </Portal>
        {onShift && (
          <div className="mt-3 flex justify-between">
            <button onClick={() => onShift(-1)} className="eyebrow flex items-center gap-1 text-muted hover:text-ink">
              <ChevronLeft className="size-4" /> {t.calendar.previous}
            </button>
            <button onClick={() => onShift(1)} className="eyebrow flex items-center gap-1 text-muted hover:text-ink">
              {t.calendar.next} <ChevronRight className="size-4" />
            </button>
          </div>
        )}
      </div>
      <div className="space-y-5">
        <DayText entry={entry} className="text-[1.08rem]" />
        {parseISO(iso).y === year && <WriteReadingButton jobs={[{ kind: "day", date: iso }]} again={!!entry?.summary} label={t.calendar.writeDay} />}
        {entry?.note && <p className="font-serif text-lg italic text-muted">{entry.note}</p>}
        {ts.map((tr, i) => (
          <TransitCard key={tr.id} t={tr} style={stagger(i)} />
        ))}
        {!eventful(entry, ts) && (
          <p className="rounded-lg border border-dashed border-line p-8 text-center italic text-muted">{t.calendar.quietDay}</p>
        )}
        {entry?.contacts?.length ? (
          <section>
            <h4 className="eyebrow text-[0.6rem] text-muted">{t.calendar.alsoToday}</h4>
            <ul className="mt-2 space-y-1.5">
              {entry.contacts.map((c) => (
                <li key={c.label} className="flex items-center gap-2.5 text-sm">
                  <span className={cn("size-1.5 shrink-0 rounded-full", NATURE_STYLES[c.nature].fill)} />
                  <span>{c.label}</span>
                  {c.lord && <span className="eyebrow text-[0.55rem] text-primary">{t.calendar.lordOfTheYear}</span>}
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

/* ---------------- YEAR ---------------- */

/**
 * Share of the year (in %) a band needs to hold its glyphs, title and sparkles. The timeline is at least
 * 760px wide, where a title character takes about 0.8% and the glyphs and sparkles about 17%.
 */
const bandRoom = (title: string) => title.length * 0.8 + 17;

export function YearTimeline({
  year,
  bars,
  eclipses,
  onPickMonth,
}: {
  year: number;
  bars: TransitReading[];
  eclipses: { date: string; label: string; kind: "solar" | "lunar" }[];
  onPickMonth?: (m: number) => void;
}) {
  const { t } = useI18n();
  const reading = useReadingModal(bars);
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
            <button
              key={m}
              onClick={() => onPickMonth?.(i + 1)}
              className="eyebrow border-l border-dashed border-line py-2 text-center text-[0.6rem] text-muted transition-colors first:border-l-0 hover:text-primary"
            >
              {m}
            </button>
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
              <button
                key={tr.id}
                onClick={() => reading.show(tr)}
                aria-label={t.reading.openFull(tr.title)}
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
              </button>
            );
          })}
        </div>
      </div>
      {reading.modal}
    </div>
  );
}
