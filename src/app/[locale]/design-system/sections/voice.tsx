import { OracleCard } from "@/components/ui/card";
import { stagger } from "@/lib/motion";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section, DontList } from "./shared";

/* 09 · How the app writes. */

export function Voice({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="voice" eyebrow={eyebrowFor(c, "voice")} title={c.voice.title} intro={c.voice.intro}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {c.voice.rules.map((r, i) => (
          <OracleCard key={r.t} className="animate-rise" style={stagger(i)}>
            <h3 className="display text-sm">{r.t}</h3>
            <p className="mt-2 text-muted">{r.d}</p>
            <p className="mt-4 border-l-2 border-primary/50 pl-3 font-serif italic">{r.ex}</p>
          </OracleCard>
        ))}
      </div>
      <OracleCard tone="ink" className="mt-6">
        <p className="eyebrow">{c.voice.bannedTitle}</p>
        <DontList items={c.voice.banned} />
        <p className="mt-4 text-sm italic opacity-80">{c.voice.checkerNote}</p>
      </OracleCard>
    </Section>
  );
}
