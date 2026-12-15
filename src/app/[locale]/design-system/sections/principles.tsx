import { OracleCard } from "@/components/ui/card";
import { Crescent, Eye, Sparkle, Starburst } from "@/components/ornaments/ornaments";
import { stagger } from "@/lib/motion";
import { type DesignSystemContent } from "../content.en";
import { eyebrowFor, Section, DontList } from "./shared";

/* 01 · The principles behind the visual direction. */

const PRINCIPLE_ICONS = [Sparkle, Starburst, Crescent, Eye];

export function Principles({ c }: { c: DesignSystemContent }) {
  return (
    <Section id="principles" eyebrow={eyebrowFor(c, "principles")} title={c.principles.title} intro={c.principles.intro}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {c.principles.ideas.map((p, i) => {
          const Icon = PRINCIPLE_ICONS[i];
          return (
            <OracleCard key={p.t} className="animate-rise" style={stagger(i)}>
              <Icon size={22} className="text-primary" />
              <h3 className="display mt-4 text-base">{p.t}</h3>
              <p className="mt-2 text-muted">{p.d}</p>
            </OracleCard>
          );
        })}
      </div>
      <OracleCard tone="ink" className="mt-6" rays>
        <p className="eyebrow">{c.principles.neverTitle}</p>
        <DontList items={c.principles.never} />
      </OracleCard>
    </Section>
  );
}
