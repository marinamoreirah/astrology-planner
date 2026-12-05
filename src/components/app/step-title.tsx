"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { QueryLink } from "./query-link";

/**
 * A round arrow beside a title, leading to the period before or after it: the neighbouring planned year, or the
 * calendar's previous month, week or day. Without `href` there is nowhere to go, and it shows as disabled.
 */
export function StepArrow({ dir, href, label, className }: { dir: -1 | 1; href?: string; label: string; className?: string }) {
  const Icon = dir < 0 ? ChevronLeft : ChevronRight;
  const shape = "grid size-10 shrink-0 place-items-center rounded-full border border-line-strong text-ink";
  if (!href)
    return (
      <span role="link" aria-disabled aria-label={label} title={label} className={cn(shape, "cursor-not-allowed opacity-30", className)}>
        <Icon className="size-4" aria-hidden />
      </span>
    );
  return (
    <QueryLink href={href} aria-label={label} title={label} className={cn(shape, "transition-colors hover:bg-sky-soft/40", className)}>
      <Icon className="size-4" aria-hidden />
    </QueryLink>
  );
}

type Step = { href?: string; label: string };

/**
 * A period's title between its two arrows: the planned year on the Year area, the month, week or day on the
 * calendar. `children` sits at the end of the row (the calendar's Today button).
 */
export function StepTitle({ title, prev, next, children, className }: { title: string; prev: Step; next: Step; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <StepArrow dir={-1} {...prev} />
      <h1 aria-live="polite" className="display min-w-0 flex-1 text-center text-lg [text-wrap:balance] md:flex-none md:px-2 md:text-left md:text-3xl">
        {title}
      </h1>
      <StepArrow dir={1} {...next} />
      {children && <div className="ml-auto hidden shrink-0 md:block">{children}</div>}
    </div>
  );
}
