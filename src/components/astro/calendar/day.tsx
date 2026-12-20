"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { addDays, fmtDayMonthYear, parseISO, weekStartOf } from "@/lib/format";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { stagger } from "@/lib/motion";
import { Portal } from "@/components/ui/card";
import { MoonPhase } from "../moon-phase";
import { WriteReadingButton } from "@/components/readings/write-reading-button";
import { TransitCard } from "../reading";
import { DayCell, DayText, eventful, transitsOn, type CalendarIndex, type CalendarTo } from "./shared";

/** One day: its portal with the date and the Moon beside its text, its transits and its quick contacts. */
export function DayDetail({
  iso,
  year,
  index,
}: {
  iso: string;
  /** The plan's year: only its days can get a written summary. */
  year: number;
  index: CalendarIndex;
}) {
  const { t } = useI18n();
  const entry = index.byDate[iso];
  const ts = transitsOn(entry, index.byId);
  const { d, weekday } = parseISO(iso);
  return (
    <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
      <div className="mx-auto w-full max-w-[300px] lg:self-start">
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
      </div>
      <div className="space-y-5">
        <DayText entry={entry} className="text-[1.08rem]" />
        {parseISO(iso).y === year && <WriteReadingButton jobs={[{ kind: "day", date: iso }]} again={!!entry?.summary} label={t.calendar.writeDay} />}
        {entry?.note && <p className="font-serif text-lg italic text-muted">{entry.note}</p>}
        {ts.map((tr, i) => (
          <TransitCard key={tr.id} t={tr} style={stagger(i)} />
        ))}
        {!eventful(entry, ts) && <p className="rounded-lg border border-dashed border-line p-8 text-center italic text-muted">{t.calendar.quietDay}</p>}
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

/** The week around a day, as a row of the month grid, to move to a neighbouring day without zooming out. */
export function WeekStrip({ iso, year, index, today, to }: { iso: string; year: number; index: CalendarIndex; today?: string; to: CalendarTo }) {
  const { t } = useI18n();
  const start = weekStartOf(iso);
  return (
    <div className="grid grid-cols-7 gap-1 md:gap-2">
      {t.dates.weekdaysShort.map((w) => (
        <div key={w} className="eyebrow pb-1 text-center text-[0.6rem] text-muted">
          {w}
        </div>
      ))}
      {Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((day, i) => (
        <DayCell
          key={day}
          iso={day}
          index={index}
          selected={day === iso}
          today={day === today}
          href={to("day", day)}
          outside={parseISO(day).y !== year}
          style={stagger(i)}
          className="aspect-[4/5] md:aspect-auto md:h-[72px] md:p-2"
        />
      ))}
    </div>
  );
}
