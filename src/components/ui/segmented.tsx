import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/*
 * The segmented pill: a few options side by side, the chosen one filled with ink. Language, the glossary
 * highlight, a person's areas and the calendar's year views all use it, so a choice between pages or between
 * views of one page always looks the same. Its items can be buttons or links.
 */

export const segmentedGroup = "flex w-fit items-center gap-1 rounded-full border border-line bg-surface/60 p-1";

export const segmentedItem = (active: boolean) =>
  cn(
    "eyebrow flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.6rem] transition-colors",
    active ? "bg-surface-ink text-on-surface-ink" : "text-muted hover:text-ink",
  );

/** A choice between views, as pressed buttons. */
export function Segmented<T extends string | boolean>({
  label,
  options,
  value,
  onChange,
  className,
}: {
  label: string;
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn(segmentedGroup, className)}>
      {options.map((o) => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={segmentedItem(o.value === value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
