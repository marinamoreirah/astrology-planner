import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Portal } from "@/components/ui/card";
import { CornerRays, Crescent, Crystal, Eye, Key, Sparkle, Sprig, StarField, Starburst } from "@/components/ornaments/ornaments";
import { stagger } from "@/lib/motion";
import type { DesignSystemContent } from "../content.en";

/* The cover of the design system: an oracle-deck card with the page title. */

export function Hero({ c }: { c: DesignSystemContent }) {
  const scattered: { el: ReactNode; cls: string }[] = [
    { el: <Starburst size={30} />, cls: "left-[8%] top-[22%] animate-twinkle" },
    { el: <Crescent size={44} />, cls: "right-[9%] top-[30%] animate-float" },
    { el: <Eye size={36} />, cls: "left-[12%] bottom-[22%] animate-float" },
    { el: <Key size={34} />, cls: "right-[12%] bottom-[18%] rotate-[-20deg]" },
    { el: <Sprig size={40} />, cls: "left-[24%] top-[10%] hidden md:block" },
    { el: <Crystal size={30} />, cls: "right-[24%] top-[12%] hidden md:block animate-float" },
    { el: <Sparkle size={18} />, cls: "left-[30%] bottom-[12%] animate-twinkle hidden md:block" },
    { el: <Sparkle size={14} />, cls: "right-[30%] bottom-[30%] animate-twinkle hidden md:block" },
  ];
  return (
    <header className="relative overflow-hidden bg-sky text-[var(--brand-cream)] dark:bg-surface dark:text-ornament">
      <StarField count={26} seed={3} className="opacity-80" />
      <CornerRays size={140} className="absolute left-0 top-0 opacity-70" />
      <CornerRays size={140} className="absolute right-0 top-0 -scale-x-100 opacity-70" />
      <CornerRays size={140} className="absolute bottom-0 left-0 -scale-y-100 opacity-70" />
      <CornerRays size={140} className="absolute bottom-0 right-0 -scale-100 opacity-70" />
      {scattered.map((s, i) => (
        <span key={i} className={cn("pointer-events-none absolute", s.cls)} style={stagger(i)}>
          {s.el}
        </span>
      ))}
      <div className="relative mx-auto flex max-w-6xl justify-center px-4 py-14 sm:py-20">
        <Portal
          className="w-full max-w-[400px] border-[var(--brand-cream)] text-[var(--brand-cream)] dark:border-ornament dark:text-ornament"
          innerClassName="border-[var(--brand-cream)] bg-[var(--brand-paper)] pb-12 pt-20 text-[var(--brand-night)] dark:border-ornament sm:pt-24"
        >
          <Eye size={42} className="mx-auto text-[var(--brand-cobalt)]" />
          <p className="eyebrow mt-4 text-[var(--brand-cobalt)]">{c.hero.eyebrow}</p>
          <h1 className="display mt-4 text-[2rem] leading-[1.15] sm:text-[2.4rem]">
            {c.hero.title[0]}
            <br />
            {c.hero.title[1]}
          </h1>
          <div className="my-6 flex items-center justify-center gap-3 text-[var(--brand-cobalt)]">
            <Sparkle size={12} className="animate-twinkle" />
            <Starburst size={18} />
            <Sparkle size={12} className="animate-twinkle" style={stagger(3)} />
          </div>
          <p className="eyebrow text-[0.66rem] leading-relaxed">
            {c.hero.tagline[0]}
            <br />
            {c.hero.tagline[1]}
          </p>
        </Portal>
      </div>
    </header>
  );
}
