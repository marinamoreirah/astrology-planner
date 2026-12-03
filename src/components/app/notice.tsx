import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { NATURE_STYLES } from "@/lib/nature-styles";
import { Eye, Sparkle } from "@/components/ornaments/ornaments";

/** A short message about the state of the app (prototype data, a missing API key...). */
export function Notice({ tone = "info", children, className }: { tone?: "info" | "warning"; children: ReactNode; className?: string }) {
  const Icon = tone === "warning" ? Eye : Sparkle;
  return (
    <p
      role={tone === "warning" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-3 rounded-md border px-4 py-3 text-sm",
        tone === "warning" ? NATURE_STYLES.mixed.tinted : "border-line bg-surface text-muted",
        className,
      )}
    >
      <Icon size={14} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  );
}
