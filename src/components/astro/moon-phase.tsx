"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { Lunation } from "@/lib/astro/types";

/**
 * Moon phase drawn as a vector from the cycle fraction (0 = new, 0.5 = full).
 * Defaults to the southern-hemisphere view (waxing crescent lit on the left).
 */
export function MoonPhase({
  phase,
  size = 20,
  hemisphere = "south",
  eclipse = false,
  className,
  label,
}: {
  phase: number;
  size?: number;
  hemisphere?: "south" | "north";
  eclipse?: boolean;
  className?: string;
  label?: string;
}) {
  const { t } = useI18n();
  const p = ((phase % 1) + 1) % 1;
  const r = 10;
  const c = 12;
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const waxing = p <= 0.5;
  // Outer limb on the lit side + elliptical terminator
  const outerSweep = waxing ? 1 : 0;
  const crescent = p < 0.25 || p > 0.75;
  const termSweep = waxing ? (crescent ? 0 : 1) : crescent ? 1 : 0;
  const d = `M${c} ${c - r} A${r} ${r} 0 0 ${outerSweep} ${c} ${c + r} A${rx.toFixed(3)} ${r} 0 0 ${termSweep} ${c} ${c - r}Z`;
  const isNew = p < 0.02 || p > 0.98;
  const isFull = Math.abs(p - 0.5) < 0.02;

  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      role="img"
      aria-label={label ?? t.ui.moonPhase}
      className={cn("shrink-0", className)}
    >
      {eclipse && (
        <circle cx={c} cy={c} r={r + 1.6} fill="none" stroke="var(--eclipse)" strokeWidth="1.2" strokeDasharray="1.4 1.6" />
      )}
      <circle cx={c} cy={c} r={r} fill="var(--moon-shadow)" stroke="currentColor" strokeWidth="1" />
      {!isNew && (
        <g transform={hemisphere === "south" ? "translate(24 0) scale(-1 1)" : undefined}>
          {isFull ? <circle cx={c} cy={c} r={r} fill="var(--moon-lit)" /> : <path d={d} fill="var(--moon-lit)" />}
        </g>
      )}
      <circle cx={c} cy={c} r={r} fill="none" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function LunationChip({ lunation, className }: { lunation: Lunation; className?: string }) {
  const { t } = useI18n();
  const label = t.lunations[lunation.kind];
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <MoonPhase phase={lunation.phase} eclipse={!!lunation.eclipse} label={label} />
      <span className="eyebrow text-[0.64rem]">
        {lunation.eclipse ? `${t.eclipse.prefix} · ` : ""}
        {label}
      </span>
    </span>
  );
}
