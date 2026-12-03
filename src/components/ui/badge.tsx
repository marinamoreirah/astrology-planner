"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { Nature } from "@/lib/astro/symbols";

// Text on a tinted surface always uses the darker "-ink" tone (≥ 4.5:1). See docs/design-system.md.
const natureStyle: Record<Nature, string> = {
  favorable: "bg-favorable-soft text-favorable-ink border-favorable/50",
  tense: "bg-tense-soft text-tense-ink border-tense/50",
  mixed: "bg-mixed-soft text-mixed-ink border-mixed/50",
  eclipse: "bg-eclipse-soft text-eclipse-ink border-eclipse/50",
};

export const natureText: Record<Nature, string> = {
  favorable: "text-favorable",
  tense: "text-tense",
  mixed: "text-mixed",
  eclipse: "text-eclipse",
};

export const natureBg: Record<Nature, string> = {
  favorable: "bg-favorable",
  tense: "bg-tense",
  mixed: "bg-mixed",
  eclipse: "bg-eclipse",
};

export function NatureBadge({ nature, className }: { nature: Nature; className?: string }) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "eyebrow inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[0.62rem]",
        natureStyle[nature],
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", natureBg[nature])} />
      {t.nature[nature]}
    </span>
  );
}

export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "eyebrow inline-flex h-6 items-center gap-1 rounded-full border border-line px-2.5 text-[0.62rem] text-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
