"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { r3 } from "@/components/ornaments/ornaments";
import type { NatalChartView } from "@/lib/astro/types";
import { ASPECTS, PLANET_GLYPHS, SIGNS, SIGN_ORDER, formatDegree, textGlyph } from "@/lib/astro/symbols";
import { stagger } from "@/lib/motion";

/**
 * SVG chart wheel with the Ascendant on the left and the zodiac running counterclockwise.
 * Rings from outside in: signs → house cusps → planets → aspect lines in the center.
 */
export function ChartWheel({ chart, className, size = 520 }: { chart: NatalChartView; className?: string; size?: number }) {
  const { t } = useI18n();
  // Without a known birth time there is no Ascendant: 0° Aries goes on the left and no houses are drawn
  const asc = chart.points.find((p) => p.id === "asc")?.longitude ?? 0;
  const C = 260;
  const R = { outer: 250, sign: 212, planet: 180, degree: 156, houseNum: 112, aspect: 100 };

  const ang = (lon: number) => ((180 + (lon - asc)) * Math.PI) / 180;
  const pt = (lon: number, r: number) => ({ x: r3(C + r * Math.cos(ang(lon))), y: r3(C - r * Math.sin(ang(lon))) });

  // Spread overlapping glyphs apart (at least 8° between bodies)
  const bodies = chart.points
    .filter((p) => p.id !== "asc" && p.id !== "mc")
    .sort((a, b) => a.longitude - b.longitude)
    .map((p) => ({ ...p, display: p.longitude }));
  for (let pass = 0; pass < 4; pass++) {
    for (let i = 1; i < bodies.length; i++) {
      const gap = bodies[i].display - bodies[i - 1].display;
      if (gap < 8) {
        bodies[i - 1].display -= (8 - gap) / 2;
        bodies[i].display += (8 - gap) / 2;
      }
    }
  }

  const lonOf = Object.fromEntries(chart.points.map((p) => [p.id, p.longitude]));

  return (
    <svg
      viewBox="0 0 520 520"
      width={size}
      height={size}
      role="img"
      aria-label={t.chart.wheelLabel(chart.name)}
      className={cn("h-auto max-w-full text-ink", className)}
    >
      {/* sign ring */}
      <circle cx={C} cy={C} r={R.outer} fill="var(--surface)" stroke="currentColor" strokeWidth="1.2" />
      <circle cx={C} cy={C} r={R.outer - 5} fill="none" stroke="currentColor" strokeWidth="0.5" opacity="0.5" />
      <circle cx={C} cy={C} r={R.sign} fill="var(--bg)" stroke="currentColor" strokeWidth="1" />
      {SIGN_ORDER.map((s, i) => {
        const a = pt(i * 30, R.sign);
        const b = pt(i * 30, R.outer - 5);
        const g = pt(i * 30 + 15, (R.sign + R.outer) / 2 - 2);
        const el = SIGNS[s].element;
        return (
          <g key={s}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth="0.8" />
            <text
              x={g.x}
              y={g.y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize="23"
              className="glyph"
              fill={`var(--${el})`}
            >
              {textGlyph(SIGNS[s].glyph)}
            </text>
          </g>
        );
      })}
      {/* ticks every 5° */}
      {Array.from({ length: 72 }).map((_, i) => {
        const a = pt(i * 5, R.sign);
        const b = pt(i * 5, R.sign - (i % 2 ? 4 : 7));
        return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth="0.5" opacity="0.6" />;
      })}

      {/* houses */}
      <circle cx={C} cy={C} r={R.aspect} fill="var(--surface)" stroke="currentColor" strokeWidth="0.8" />
      {chart.cusps.map((c, i) => {
        const angular = i % 3 === 0;
        const a = pt(c, R.aspect);
        const b = pt(c, R.sign);
        const next = chart.cusps[(i + 1) % 12];
        const mid = c + (((next - c + 360) % 360) / 2);
        const n = pt(mid, R.houseNum);
        return (
          <g key={i}>
            <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="currentColor" strokeWidth={angular ? 1.6 : 0.6} opacity={angular ? 1 : 0.55} />
            <text x={n.x} y={n.y} textAnchor="middle" dominantBaseline="central" fontSize="11" fill="var(--ink-faint)" className="font-display">
              {i + 1}
            </text>
          </g>
        );
      })}
      {/* The four angles: ASC and MC, with DSC and IC drawn opposite them */}
      {([["asc", "AC", 0], ["mc", "MC", 0], ["asc", "DC", 180], ["mc", "IC", 180]] as const).map(([id, label, offset]) => {
        const base = lonOf[id];
        if (base === undefined) return null;
        const l = (base + offset) % 360;
        const p = pt(l, R.outer + 0);
        const q = pt(l, R.outer - 22);
        return (
          <g key={label}>
            <line x1={pt(l, R.sign).x} y1={pt(l, R.sign).y} x2={p.x} y2={p.y} stroke="var(--primary)" strokeWidth="2" />
            <text x={q.x} y={q.y} dx={id === "asc" ? 0 : 14} textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="700" fill="var(--primary)" className="font-display">
              {label}
            </text>
          </g>
        );
      })}

      {/* aspects */}
      <g className="animate-portal" style={{ animationDuration: "1.4s" }}>
        {chart.aspects.map((a, i) => {
          const la = lonOf[a.a];
          const lb = lonOf[a.b];
          if (la === undefined || lb === undefined) return null;
          const p = pt(la, R.aspect - 2);
          const q = pt(lb, R.aspect - 2);
          const nature = ASPECTS[a.aspect].nature;
          return (
            <line
              key={i}
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              stroke={NATURE_STYLES[nature].stroke}
              strokeWidth={a.orb < 2 ? 1.6 : 1}
              strokeDasharray={nature === "mixed" ? "3 3" : "0"}
              opacity={0.85}
            />
          );
        })}
      </g>

      {/* planets */}
      {bodies.map((b, i) => {
        const g = pt(b.display, R.planet);
        const tick1 = pt(b.longitude, R.sign);
        const tick2 = pt(b.longitude, R.sign - 10);
        const deg = pt(b.display, R.degree);
        const f = formatDegree(b.longitude);
        return (
          <g key={b.id} className="animate-rise" style={stagger(i)}>
            <line x1={tick1.x} y1={tick1.y} x2={tick2.x} y2={tick2.y} stroke="currentColor" strokeWidth="1.2" />
            <text x={g.x} y={g.y} textAnchor="middle" dominantBaseline="central" fontSize="22" className="glyph" fill="currentColor">
              <title>{`${t.planets[b.id]} ${f.label} ${t.signs[f.sign]}${b.retrograde ? " (R)" : ""}`}</title>
              {textGlyph(PLANET_GLYPHS[b.id])}
            </text>
            <text x={deg.x} y={deg.y} textAnchor="middle" dominantBaseline="central" fontSize="9.5" fill="var(--ink-muted)" className="font-display tabular-nums">
              {f.deg}°{b.retrograde ? "ʀ" : ""}
            </text>
          </g>
        );
      })}
      <circle cx={C} cy={C} r={3} fill="currentColor" />
    </svg>
  );
}
