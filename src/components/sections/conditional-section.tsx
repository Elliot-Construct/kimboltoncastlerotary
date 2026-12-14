import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Hide-or-fallback section wrapper (W6 brief §14).
 *
 * Renders `children` only when `show` is true. When it is false, renders
 * `fallback` if provided (curated empty state), otherwise nothing at all —
 * so a heading is never left over an unexplained empty area.
 *
 * Usage:
 *   <ConditionalSection show={items.length > 0} fallback={<EmptyNote …/>}>
 *     …section…
 *   </ConditionalSection>
 */
export function ConditionalSection({
  show,
  fallback,
  className,
  children,
}: {
  show: boolean;
  fallback?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  if (!show) return fallback ?? null;
  return <div className={cn(className)}>{children}</div>;
}