"use client";

import { Dialog, Tabs as RTabs, Tooltip as RTooltip } from "radix-ui";
import { X } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Sparkle } from "@/components/ornaments/ornaments";
import { useI18n } from "@/i18n/provider";

/* ---------------- Tabs: abas em arco ---------------- */

export const Tabs = RTabs.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof RTabs.List>) {
  return (
    <RTabs.List
      className={cn("relative flex items-end gap-1 border-b border-line-strong/70", className)}
      {...props}
    />
  );
}

export function TabsTrigger({ className, children, ...props }: ComponentProps<typeof RTabs.Trigger>) {
  return (
    <RTabs.Trigger
      className={cn(
        // The active arch has no bottom border: its sides run 1px over the baseline and the
        // background covers that segment, so arch and baseline read as one continuous stroke.
        "group portal-wide relative -mb-px flex h-12 items-center gap-1.5 border border-b-0 border-transparent px-5 pt-2",
        "eyebrow text-muted transition-colors duration-300 hover:text-ink",
        "data-[state=active]:border-line-strong/70 data-[state=active]:bg-[var(--tabs-bg,var(--bg))] data-[state=active]:text-ink",
        // Keyboard focus recolors the arch itself; never draw a second frame
        "focus-visible:outline-none focus-visible:border-primary focus-visible:text-primary",
        className,
      )}
      {...props}
    >
      <Sparkle size={9} className="hidden text-primary group-data-[state=active]:block group-data-[state=active]:animate-twinkle" />
      {children}
    </RTabs.Trigger>
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof RTabs.Content>) {
  return <RTabs.Content className={cn("pt-6 data-[state=active]:animate-rise", className)} {...props} />;
}

/* ---------------- Tooltip ---------------- */

export function Tooltip({ content, children }: { content: ReactNode; children: ReactNode }) {
  return (
    <RTooltip.Provider delayDuration={150}>
      <RTooltip.Root>
        <RTooltip.Trigger asChild>{children}</RTooltip.Trigger>
        <RTooltip.Portal>
          <RTooltip.Content
            sideOffset={6}
            className="z-50 max-w-64 rounded-md bg-surface-ink px-3 py-2 font-serif text-sm text-on-surface-ink shadow-card data-[state=delayed-open]:animate-rise"
          >
            {content}
            <RTooltip.Arrow className="fill-surface-ink" />
          </RTooltip.Content>
        </RTooltip.Portal>
      </RTooltip.Root>
    </RTooltip.Provider>
  );
}

/* ---------------- Modal ---------------- */
/*
 * Mobile: a sheet that slides up from the bottom, header aligned left.
 * From md up: a centered window about 60% of the screen wide with an arched top. The arch is a half
 * ellipse (--arch-h tall): a true semicircle would be half the window's width, too tall for a header.
 * Content respects the arch: close button at the apex, header centered inside it, body below it.
 */

export function Modal({
  open,
  onOpenChange,
  title,
  eyebrow,
  children,
  trigger,
}: {
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  trigger?: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim backdrop-blur-[2px] data-[state=open]:animate-[rise_.3s_ease-out]" />
        <Dialog.Content
          tabIndex={-1}
          onOpenAutoFocus={(e) => {
            // Focus the window itself (not the close button) so no focus ring flashes on open
            e.preventDefault();
            (e.currentTarget as HTMLElement | null)?.focus();
          }}
          className={cn(
            "fixed z-50 flex flex-col bg-bg text-ink outline-none data-[state=open]:animate-[rise_.45s_var(--ease-gentle)]",
            // Mobile: bottom sheet
            "inset-x-0 bottom-0 max-h-[88dvh] rounded-t-[32px] shadow-2xl",
            // md and up: centered arched window. inset-0 + m-auto + h-fit centers it without transforms, which the animation uses
            "md:inset-0 md:m-auto md:h-fit md:max-h-[85dvh] md:w-[60vw] md:min-w-[640px] md:max-w-[960px] md:rounded-b-lg md:[--arch-h:160px]",
            "md:[border-top-left-radius:50%_var(--arch-h)] md:[border-top-right-radius:50%_var(--arch-h)]",
          )}
        >
          {/* Inner hairline following the arch */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-[7px] hidden rounded-b-[14px] border border-line-strong/35 [border-top-left-radius:50%_calc(var(--arch-h)-7px)] [border-top-right-radius:50%_calc(var(--arch-h)-7px)] md:block"
          />
          <div className="mx-auto mt-3 h-1 w-10 shrink-0 rounded-full bg-line md:hidden" />

          <div className="relative flex shrink-0 items-start justify-between gap-4 px-6 pb-4 pt-5 md:min-h-[var(--arch-h)] md:flex-col md:items-center md:gap-3 md:px-24 md:pb-6 md:pt-5 md:text-center">
            <Dialog.Close className="order-last grid size-9 shrink-0 place-items-center rounded-full border border-line text-muted transition hover:rotate-90 hover:border-line-strong hover:text-ink focus-visible:border-primary focus-visible:text-primary focus-visible:outline-none md:order-first">
              <X className="size-4" />
              <span className="sr-only">{t.ui.close}</span>
            </Dialog.Close>
            <div className="min-w-0">
              {eyebrow && <p className="eyebrow text-primary">{eyebrow}</p>}
              <Dialog.Title className="display mt-1.5 text-xl md:text-2xl">{title}</Dialog.Title>
              <Sparkle size={12} className="mx-auto mt-3 hidden animate-twinkle text-primary md:block" />
            </div>
          </div>
          <Dialog.Description className="sr-only">{title}</Dialog.Description>
          <div className="relative flex-1 overflow-y-auto px-6 pb-8 md:px-10">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
