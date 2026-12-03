"use client";

import { useEffect, useState } from "react";
import { Crescent, Sun } from "@/components/ornaments/ornaments";
import { cn } from "@/lib/cn";
import { useI18n } from "@/i18n/provider";

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    const set = document.documentElement.dataset.theme;
    const sys = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the theme can only be read on the client
    setTheme(set === "dark" || set === "light" ? set : sys);
  }, []);

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {}
    setTheme(next);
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
