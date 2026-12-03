"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import type { Nature } from "@/lib/astro/symbols";
import { NATURE_STYLES } from "@/lib/nature-styles";

export function NatureBadge({ nature, className }: { nature: Nature; className?: string }) {
  const { t } = useI18n();
  return (
    <span
      className={cn(
        "eyebrow inline-flex h-6 items-center gap-1.5 rounded-full border px-2.5 text-[0.62rem]",
        NATURE_STYLES[nature].tinted,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", NATURE_STYLES[nature].fill)} />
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
