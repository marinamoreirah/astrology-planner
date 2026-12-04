"use client";

import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";
import { useGlossaryHighlight } from "./glossary-text";

/** On or off for the glossary highlight in readings, in the same pill as the language switcher. */
export function GlossaryHighlightToggle() {
  const { t } = useI18n();
  const [on, set] = useGlossaryHighlight();
  return (
    <div role="group" aria-label={t.settings.glossaryHighlight} className="flex items-center gap-1 rounded-full border border-line p-1">
      {[true, false].map((value) => (
        <button
          key={String(value)}
          type="button"
          aria-pressed={on === value}
          onClick={() => set(value)}
          className={cn(
            "eyebrow rounded-full px-3 py-1.5 text-[0.6rem] transition-colors",
            on === value ? "bg-surface-ink text-on-surface-ink" : "text-muted hover:text-ink",
          )}
        >
          {value ? t.settings.on : t.settings.off}
        </button>
      ))}
    </div>
  );
}
