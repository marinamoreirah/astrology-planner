"use client";

import { Fragment, useState } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { PlanetId, SignId } from "@/lib/astro/symbols";
import { fmtShort } from "@/lib/format";
import { Portal } from "@/components/ui/card";
import { Eye, Sun } from "@/components/ornaments/ornaments";
import { PlanetGlyph } from "./glyphs";

export type YearPeriodView = {
  from: string;
  until?: string;
  house: number;
  sign: SignId;
  lord: PlanetId;
  theme: string;
  solarReturn?: { date: string; ascendant: SignId; angular: PlanetId[] };
};

/**
 * The theme of the year as portals, one per part of the year. The year splits at the birthday, when both the
 * profection and the solar return change, so a calendar year usually shows two stacked portals: the one in
 * front is read, the other peeks out behind it, and the two dates below switch between them.
 */
export function YearPortals({ year, periods, today }: { year: number; periods: YearPeriodView[]; today: string }) {
  const { t } = useI18n();
  const opening = periods.findLastIndex((p) => p.from <= today);
  const [active, setActive] = useState(Math.max(opening, 0));
  const label = (p: YearPeriodView) =>
    p.until ? t.plan.periods.until(fmtShort(t, p.until, true)) : t.plan.periods.from(fmtShort(t, p.from, true));

  return (
    <div className="mx-auto w-full max-w-[340px]">
      <div className={cn("relative text-primary", periods.length > 1 && "mr-4 mt-4")}>
        {periods.map((p, i) => (
          <div
            key={p.from}
            aria-hidden={i !== active}
            className={cn(
              "transition-[transform,opacity] duration-500 ease-out",
              i === active ? "relative z-10" : "absolute inset-0 z-0 translate-x-4 -translate-y-4 opacity-60",
            )}
          >
            <Portal stars={{ count: 12, seed: i + 1 }} animate={false} className="bg-bg" innerClassName="flex min-h-[420px] flex-col items-center justify-center gap-3">
              <Eye size={30} className="text-ornament" />
              <p className="eyebrow text-muted">{t.summary.year}</p>
              <h3 className="display text-2xl text-ink">{year}</h3>
              <p className="font-serif text-xl italic leading-snug text-primary">{p.theme}</p>
              <div className="mt-2 w-full space-y-1.5 border-t border-dashed border-line pt-4 text-ink">
                <p className="flex items-center justify-center gap-2 font-display text-sm font-semibold">
                  <PlanetGlyph id={p.lord} className="text-primary" />
                  {t.plan.periods.line(p.house, p.sign, p.lord)}
                </p>
                <p className="text-sm text-muted">{t.plan.periods.houses[p.house - 1]}</p>
                {p.solarReturn && (
                  <p className="text-sm text-muted">
                    {t.plan.periods.solarReturn(fmtShort(t, p.solarReturn.date, true), t.signs[p.solarReturn.ascendant], p.solarReturn.angular)}
                  </p>
                )}
              </div>
            </Portal>
          </div>
        ))}
      </div>

      {periods.length > 1 && (
        // Two dates under the portals, with a Sun between them
        <div role="tablist" aria-label={t.plan.periods.choose} className="mt-4 flex items-center justify-center gap-3">
          {periods.map((p, i) => (
            <Fragment key={p.from}>
              {i > 0 && (
                // The solar returns split the year, so a Sun sits between the dates: it turns half a circle
                // toward the period chosen, and keeps a slow spin of its own
                <span aria-hidden className="shrink-0 text-primary transition-transform duration-700 ease-out" style={{ transform: `rotate(${active * 180}deg)` }}>
                  <Sun size={18} className="animate-spin-slow [animation-duration:30s]" />
                </span>
              )}
              <button
                role="tab"
                aria-selected={i === active}
                onClick={() => setActive(i)}
                className={cn("eyebrow whitespace-nowrap py-1 text-[0.58rem] transition-colors", i === active ? "text-primary" : "text-faint hover:text-ink")}
              >
                {label(p)}
              </button>
            </Fragment>
          ))}
        </div>
      )}
      <p className="mt-4 px-2 text-center text-xs leading-relaxed text-muted">{t.plan.periods.hint}</p>
    </div>
  );
}
