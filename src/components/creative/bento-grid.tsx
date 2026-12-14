import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Bento Grid foundation (Aceternity UI bento-grid, adapted).
 * Responsive asymmetric grid; DOM order is meaningful on mobile.
 * Layout-only: no motion, so reduced motion is a no-op by design.
 */
export function BentoGrid({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      data-creative="bento-grid"
      className={cn(
        "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4",
        "[&>[data-span='wide']]:sm:col-span-2 [&>[data-span='tall']]:sm:row-span-2",
        "[&>[data-span='full']]:sm:col-span-2 [&>[data-span='full']]:lg:col-span-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function BentoCell({
  children,
  className = "",
  span,
}: {
  children: ReactNode;
  className?: string;
  span?: "wide" | "tall";
}) {
  return (
    <div
      data-span={span}
      className={cn(
        "rounded-lg border border-border bg-card p-6 text-card-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}