import type { SVGProps } from "react";
import { cn } from "@/lib/cn";
import { stagger } from "@/lib/motion";

/**
 * Fine-line ornaments in the spirit of oracle-deck illustrations.
 * Rules: 2D, 1.25 stroke in a 24 viewBox, round caps, color = currentColor.
 */

/** Round coordinates so server and client render identical SVG (avoids hydration mismatches). */
export const r3 = (n: number) => Math.round(n * 1000) / 1000;

type P = SVGProps<SVGSVGElement> & { size?: number | string };

function Svg({ size = 24, className, children, ...rest }: P) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className={cn("shrink-0", className)}
      {...rest}
    >
      {children}
    </svg>
  );
}

/** Brilho de 4 pontas (o elemento mais recorrente da marca). */
export function Sparkle(props: P) {
  return (
    <Svg {...props}>
      <path
        d="M12 2.5c.5 5.6 3.4 8.5 9 9-5.6.5-8.5 3.4-9 9-.5-5.6-3.4-8.5-9-9 5.6-.5 8.5-3.4 9-9Z"
        fill="currentColor"
        stroke="none"
      />
    </Svg>
  );
}

export function StarDot(props: P) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
    </Svg>
  );
}

/** Estrela de 8 raios (✸ da capa). */
export function Starburst(props: P) {
  return (
    <Svg {...props}>
      <path d="M12 4v16M4 12h16M6.3 6.3l11.4 11.4M17.7 6.3 6.3 17.7" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function Crescent(props: P) {
  return (
    <Svg {...props}>
      <path d="M15.5 3.2a9 9 0 1 0 5.3 12.6A7.2 7.2 0 0 1 15.5 3.2Z" />
    </Svg>
  );
}

export function Sun(props: P) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="4.2" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        const r1 = i % 2 ? 6.4 : 6;
        const r2 = i % 2 ? 8.6 : 10.5;
        return (
          <line
            key={i}
            x1={r3(12 + r1 * Math.cos(a))}
            y1={r3(12 + r1 * Math.sin(a))}
            x2={r3(12 + r2 * Math.cos(a))}
            y2={r3(12 + r2 * Math.sin(a))}
          />
        );
      })}
    </Svg>
  );
}

/** Eye: watch out / attention points. */
export function Eye(props: P) {
  return (
    <Svg {...props}>
      <path d="M2.5 12.5c2.6-4 5.8-6 9.5-6s6.9 2 9.5 6c-2.6 4-5.8 6-9.5 6s-6.9-2-9.5-6Z" />
      <circle cx="12" cy="12.5" r="3" />
      <circle cx="12" cy="12.5" r="1" fill="currentColor" stroke="none" />
      <path d="M12 3v1.6M7 4.2l.8 1.4M17 4.2l-.8 1.4M3.6 6.6l1.2 1M20.4 6.6l-1.2 1" />
    </Svg>
  );
}

/** Chave (oportunidades). */
export function Key(props: P) {
  return (
    <Svg {...props}>
      <circle cx="5.6" cy="9.2" r="2.1" />
      <circle cx="5.6" cy="14.8" r="2.1" />
      <circle cx="8.4" cy="12" r="2.1" />
      <path d="M10.5 12h11M17.5 12v2.6M20 12v2" />
    </Svg>
  );
}

/** Cristal (impactos positivos / valor). */
export function Crystal(props: P) {
  return (
    <Svg {...props}>
      <path d="M12 2.5 17.5 9 12 21.5 6.5 9 12 2.5Z" />
      <path d="M6.5 9h11M12 2.5 10 9l2 12.5L14 9l-2-6.5" />
    </Svg>
  );
}

/** Ramo (crescimento). */
export function Sprig(props: P) {
  return (
    <Svg {...props}>
      <path d="M5 21C9 15 13 9.5 19.5 3" />
      <path d="M8.2 16.5c-2.3-.2-3.8-1.4-4.3-3.6 2.3-.1 3.8 1.1 4.3 3.6ZM11 12.6c-2.3-.4-3.6-1.8-3.8-4 2.3.2 3.6 1.6 3.8 4ZM10.6 15.6c.6-2.2 2.1-3.4 4.4-3.5-.6 2.2-2.1 3.4-4.4 3.5ZM13.7 11.4c.8-2.1 2.4-3.2 4.7-3.1-.8 2.1-2.4 3.2-4.7 3.1Z" />
    </Svg>
  );
}

/** Cometa (impactos negativos / imprevistos). */
export function Comet(props: P) {
  return (
    <Svg {...props}>
      <circle cx="17.5" cy="6.5" r="2.6" />
      <path d="M15.4 8.4 4 19.8M13.6 6.3 6.5 13.4M17.8 10.4 10.7 17.5" />
    </Svg>
  );
}

/** Constellation: connections with past moments of the cycle. */
export function Constellation(props: P) {
  return (
    <Svg {...props}>
      <path d="M3.5 17.5 8 13l5 2.5 3.5-6 4-3.5" strokeDasharray="0.1 0" />
      {[
        [3.5, 17.5],
        [8, 13],
        [13, 15.5],
        [16.5, 9.5],
        [20.5, 6],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.3" fill="currentColor" stroke="none" />
      ))}
    </Svg>
  );
}

/** Chart wheel: the birth chart, as the icon of a person's Chart area. */
export function Wheel(props: P) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M3.5 12H8M16 12h4.5M12 3.5V8M12 16v4.5" />
    </Svg>
  );
}

/** A portal holding days: the icon of a person's Calendar area. */
export function ArchDays(props: P) {
  return (
    <Svg {...props}>
      <path d="M5 20V10a7 7 0 0 1 14 0v10ZM5 20h14" />
      <path d="M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h.01" />
    </Svg>
  );
}

/** Raios de canto, como nas bordas da capa. Usar em cantos de molduras. */
export function CornerRays({ size = 64, className, ...rest }: P) {
  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.1}
      strokeLinecap="round"
      aria-hidden
      className={cn("shrink-0", className)}
      {...rest}
    >
      {Array.from({ length: 9 }).map((_, i) => {
        const a = (i / 8) * (Math.PI / 2);
        const len = i % 2 ? 34 : 52;
        return <line key={i} x1={0} y1={0} x2={r3(len * Math.cos(a))} y2={r3(len * Math.sin(a))} />;
      })}
    </svg>
  );
}

/** Twinkling star field for featured areas. */
export function StarField({ className, count = 14, seed = 7 }: { className?: string; count?: number; seed?: number }) {
  // Deterministic PRNG so server and client place stars identically
  let s = seed;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const stars = Array.from({ length: count }).map((_, i) => ({
    x: rnd() * 100,
    y: rnd() * 100,
    size: rnd() > 0.6 ? 14 : 9,
    sparkle: rnd() > 0.5,
    i,
  }));
  return (
    <div className={cn("pointer-events-none absolute inset-0", className)} aria-hidden>
      {stars.map((st) => (
        <span
          key={st.i}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: `${st.x}%`, top: `${st.y}%` }}
        >
          {st.sparkle ? (
            <Sparkle size={st.size} className="animate-twinkle" style={stagger(st.i % 7)} />
          ) : (
            <StarDot size={st.size * 0.6} className="animate-twinkle" style={stagger(st.i % 5)} />
          )}
        </span>
      ))}
    </div>
  );
}

export const ORNAMENTS = {
  Sparkle,
  StarDot,
  Starburst,
  Crescent,
  Sun,
  Eye,
  Key,
  Crystal,
  Sprig,
  Comet,
  Constellation,
};
