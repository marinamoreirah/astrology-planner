import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  [
    "group relative inline-flex items-center justify-center gap-2 rounded-full",
    "font-display font-semibold uppercase tracking-[0.16em] whitespace-nowrap",
    "transition-[transform,background-color,color,box-shadow] duration-300 ease-[var(--ease-celeste)]",
    "hover:-translate-y-0.5 active:translate-y-0 disabled:pointer-events-none disabled:opacity-45",
    "[&_svg]:transition-transform [&_svg]:duration-500 hover:[&_svg]:rotate-45",
  ],
  {
    variants: {
      variant: {
        primary: "bg-primary text-on-primary shadow-[var(--shadow-card)] hover:shadow-[0_8px_22px_-10px_var(--primary)]",
        ink: "bg-surface-ink text-on-surface-ink hover:shadow-[var(--shadow-card)]",
        outline:
          "border border-line-strong text-ink outline outline-1 outline-offset-[3px] outline-line hover:bg-surface",
        ghost: "text-ink hover:bg-sky-soft/40",
      },
      size: {
        sm: "h-8 px-4 text-[0.68rem]",
        md: "h-11 px-6 text-[0.74rem]",
        lg: "h-14 px-8 text-[0.8rem]",
        icon: "size-10 text-base tracking-normal",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: ButtonProps) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
