import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CornerRays, StarField } from "@/components/ornaments/ornaments";

/**
 * OracleCard: concave corners plus an inner hairline, like an oracle card.
 * The default content surface of the app.
 */
const oracle = cva("notched relative", {
  variants: {
    tone: {
      paper: "bg-surface text-ink",
      ink: "bg-surface-ink text-on-surface-ink",
    },
    pad: { sm: "p-4", md: "p-5 sm:p-6", lg: "p-6 sm:p-9" },
  },
  defaultVariants: { tone: "paper", pad: "md" },
});

export function OracleCard({
  tone,
  pad,
  frame = true,
  rays = false,
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLDivElement> & VariantProps<typeof oracle> & { frame?: boolean; rays?: boolean }) {
  return (
    <div className={cn(oracle({ tone, pad }), "drop-shadow-[0_10px_18px_var(--card-drop)]", className)} {...rest}>
      {frame && (
        <div
          aria-hidden
          className="notched pointer-events-none absolute inset-[7px] border border-current opacity-25 [--notch:10px]"
        />
      )}
      {rays && (
        <>
          <CornerRays size={56} className="pointer-events-none absolute left-2 top-2 opacity-35" />
          <CornerRays size={56} className="pointer-events-none absolute right-2 top-2 -scale-x-100 opacity-35" />
        </>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}

/**
 * Portal: arched frame with a double hairline.
 * Use it for ONE piece of content per screen: the month summary, the theme of the year, the transit of the day.
 */
export function Portal({
  children,
  className,
  innerClassName,
  animate = true,
  stars,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  animate?: boolean;
  /** Twinkling stars behind the content. `seed` varies the layout between portals. */
  stars?: { count: number; seed?: number };
}) {
  return (
    <div className={cn("portal relative border border-current p-[5px]", animate && "animate-portal", className)}>
      {/* isolate + -z-10: the stars paint above the background and below every child */}
      <div className={cn("portal h-full border border-current px-6 pb-8 pt-14 text-center", stars && "relative isolate overflow-hidden", innerClassName)}>
        {stars && <StarField count={stars.count} seed={stars.seed} className="-z-10 text-ornament opacity-70" />}
        {children}
      </div>
    </div>
  );
}

const ARCH_SIZES = {
  xs: "h-10 w-[34px] pt-1 text-[1.1rem]",
  sm: "h-[52px] w-11 pt-1.5 text-[1.45rem]",
  md: "h-[68px] w-14 pt-2 text-[1.9rem]",
} as const;

/** Small arched tile that holds one glyph: the planet of a transit, the Sun sign of a person. Decorative. */
export function ArchMedallion({
  children,
  size = "md",
  className,
}: {
  children: ReactNode;
  size?: keyof typeof ARCH_SIZES;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("portal relative grid shrink-0 place-items-center border", ARCH_SIZES[size], className)}>
      {children}
    </span>
  );
}

/** Section header: spaced label + display title. */
export function SectionTitle({
  eyebrow,
  title,
  children,
  className,
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("flex flex-col gap-2", className)}>
      {eyebrow && <span className="eyebrow text-primary">{eyebrow}</span>}
      <h2 className="display text-2xl sm:text-3xl">{title}</h2>
      {children && <div className="max-w-2xl text-muted">{children}</div>}
    </header>
  );
}
