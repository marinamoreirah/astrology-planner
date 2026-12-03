"use client";

import { useI18n } from "@/i18n/provider";
import type { NatalChartView } from "@/lib/astro/types";
import { formatDegree } from "@/lib/astro/symbols";
import { PlanetGlyph, SignGlyph } from "./glyphs";

export function PositionsTable({ chart }: { chart: NatalChartView }) {
  const { t } = useI18n();
  return (
    <div className="overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface">
      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-line-strong/60">
            <th className="eyebrow px-4 py-3 text-[0.6rem] text-muted">{t.chart.point}</th>
            <th className="eyebrow px-4 py-3 text-[0.6rem] text-muted">{t.chart.position}</th>
            <th className="eyebrow px-4 py-3 text-right text-[0.6rem] text-muted">{t.chart.house}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-dashed divide-line">
          {chart.points.map((p) => {
            const f = formatDegree(p.longitude);
            return (
              <tr key={p.id} className="transition-colors hover:bg-sky-soft/20">
                <td className="px-4 py-2.5">
                  <span className="flex items-center gap-3">
                    <PlanetGlyph id={p.id} className="w-6 text-center text-lg" />
                    <span>{t.planets[p.id]}</span>
                  </span>
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  <span className="flex items-center gap-2">
                    <span className="font-display text-sm font-medium">{f.label}</span>
                    <SignGlyph id={f.sign} colored className="text-base" />
                    <span className="hidden text-muted sm:inline">{t.signs[f.sign]}</span>
                    {p.retrograde && <span className="eyebrow text-[0.58rem] text-tense">{t.chart.retrograde}</span>}
                  </span>
                </td>
                <td className="px-4 py-2.5 text-right font-display text-sm tabular-nums text-muted">{p.house ?? "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
