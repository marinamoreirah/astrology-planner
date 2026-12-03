import type { ReactNode } from "react";
import { Portal } from "@/components/ui/card";
import { Crescent } from "@/components/ornaments/ornaments";

/** What a list shows when it has nothing yet: a portal with a short explanation and the next action. */
export function EmptyState({ title, body, action }: { title: string; body: string; action?: ReactNode }) {
  return (
    <Portal stars={{ count: 10, seed: 5 }} className="mx-auto max-w-md text-primary" innerClassName="flex flex-col items-center gap-3 px-6 pt-12 sm:px-10">
      <Crescent size={32} className="animate-float text-ornament" />
      <h2 className="display text-xl text-ink">{title}</h2>
      <p className="text-muted">{body}</p>
      {action && <div className="mt-2">{action}</div>}
    </Portal>
  );
}
