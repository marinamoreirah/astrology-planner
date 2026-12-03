"use client";

import { useSyncExternalStore } from "react";
import { Crescent, Sun } from "@/components/ornaments/ornaments";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";

type Theme = "light" | "dark";

/*
 * The theme lives on <html data-theme>, set before paint by the layout script. Every toggle reads it
 * from there and re-renders when it changes, so several toggles on one page stay in sync.
 */
const media = () => window.matchMedia("(prefers-color-scheme: dark)");

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  media().addEventListener("change", onChange);
  return () => {
    observer.disconnect();
    media().removeEventListener("change", onChange);
  };
}

function currentTheme(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return media().matches ? "dark" : "light";
}

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useI18n();
  // On the server the theme is unknown; render the light-mode icon until hydration
  const theme = useSyncExternalStore(subscribe, currentTheme, () => "light" as Theme);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
  };

  return (
    <button
      onClick={toggle}
      aria-label={theme === "dark" ? t.ui.lightMode : t.ui.darkMode}
      className={cn(
        "relative grid size-10 place-items-center rounded-full border border-line text-ink transition hover:border-line-strong",
        className,
      )}
    >
      <Sun size={20} className={cn("absolute transition-all duration-500", theme === "dark" ? "rotate-90 scale-0 opacity-0" : "opacity-100")} />
      <Crescent size={18} className={cn("absolute transition-all duration-500", theme === "dark" ? "opacity-100" : "-rotate-90 scale-0 opacity-0")} />
    </button>
  );
}
