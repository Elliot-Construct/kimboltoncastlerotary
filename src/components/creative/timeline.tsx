"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Timeline foundation (Aceternity UI timeline, adapted).
 * Semantic ordered list; the connecting line draws in unless reduced motion.
 */
export function Timeline({ children }: { children: ReactNode }) {
  const reduced = useReducedMotion();
  return (
    <ol
      data-creative="timeline"
      className="relative ml-4 border-l-2 border-border pl-8"
      style={reduced ? undefined : { borderLeftColor: "var(--border)" }}
    >
      {children}
    </ol>
  );
}

export function TimelineItem({
  title,
  period,
  children,
}: {
  title: string;
  period?: string;
  children: ReactNode;
}) {
  return (
    <li className="relative pb-10 last:pb-0">
      <span
        aria-hidden="true"
        className="absolute -left-[2.35rem] top-1.5 h-3 w-3 rounded-full bg-[var(--brand-gold)] ring-4 ring-[var(--background)]"
      />
      <h3 className="font-[var(--font-editorial)] text-lg text-foreground">{title}</h3>
      {period && <p className="text-sm text-muted-foreground">{period}</p>}
      <div className="mt-2 text-foreground">{children}</div>
    </li>
  );
}