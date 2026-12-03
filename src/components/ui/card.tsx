import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CornerRays } from "@/components/ornaments/ornaments";

/**
 * OracleCard: concave corners plus an inner hairline, like an oracle card.
 * The default content surface of the app.
 */
const oracle = cva("notched relative", {
  variants: {
    tone: {
      paper: "bg-surface text-ink",
      ink: "bg-surface-ink text-on-surface-ink",
      cobalt: "bg-[var(--brand-cobalt)] text-[var(--brand-cream)]",
      sky: "bg-sky text-[var(--brand-night)]",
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
    <div className={cn(oracle({ tone, pad }), "drop-shadow-[0_10px_18px_rgb(20_27_92/0.10)]", className)} {...rest}>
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
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  animate?: boolean;
}) {
  return (
    <div className={cn("portal relative border border-current p-[5px]", animate && "animate-portal", className)}>
      <div className={cn("portal h-full border border-current px-6 pb-8 pt-14 text-center", innerClassName)}>
        {children}
      </div>
    </div>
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
