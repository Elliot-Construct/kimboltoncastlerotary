import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Bento Grid foundation (Aceternity UI bento-grid, adapted).
 * Responsive asymmetric grid; DOM order is meaningful on mobile.
 * Layout-only: no motion, so reduced motion is a no-op by design.
 *
 * `layout="areas"` switches to the explicit grid-template-areas composition
 * (W6 brief §6.1): each child names its area via `gridArea`, so desktop,
 * tablet and mobile arrangements are designed rather than left to automatic
 * placement. Area names and their responsive definitions live in
 * globals.css (.kcrc-bento-areas). PhotoTile's `imageAspect="fill"` lets a
 * feature cell's photograph absorb the remaining cell height instead of
 * leaving stretched whitespace (W6 brief §6.2).
 */
export function BentoGrid({
  children,
  className = "",
  layout = "auto",
}: {
  children: ReactNode;
  className?: string;
  layout?: "auto" | "areas";
}) {
  return (
    <div
      data-creative="bento-grid"
      className={cn(
        layout === "areas"
          ? "kcrc-bento-areas"
          : "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4",
        layout === "auto" &&
          "[&>[data-span='wide']]:sm:col-span-2 [&>[data-span='tall']]:sm:row-span-2",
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
  gridArea,
}: {
  children: ReactNode;
  className?: string;
  span?: "wide" | "tall";
  gridArea?: string;
}) {
  return (
    <div
      data-span={span}
      style={gridArea ? { gridArea } : undefined}
      className={cn(
        "rounded-lg border border-border bg-card p-6 text-card-foreground",
        className,
      )}
    >
      {children}
    </div>
  );
}