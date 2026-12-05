import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** The centered column every app screen sits in, under the header. */
export function PageMain({ className, children }: { className?: string; children: ReactNode }) {
  return <main className={cn("mx-auto w-full max-w-5xl flex-1 space-y-10 px-4 py-10 sm:px-8", className)}>{children}</main>;
}
