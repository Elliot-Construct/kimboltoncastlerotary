"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Animated List foundation (Magic UI animated-list, adapted).
 * Staggered entrance for list items; list semantics preserved.
 * Under reduced motion every item renders visible with no stagger.
 */
export function AnimatedList({
  items,
  className = "",
}: {
  items: ReactNode[];
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <ul data-creative="animated-list" className={className}>
      {items.map((item, i) => (
        <li
          key={i}
          className={reduced ? undefined : "animate-[kcrc-fade-up_var(--motion-duration-slow)_var(--motion-ease-out)_both]"}
          style={reduced ? undefined : { animationDelay: `${i * 90}ms` }}
        >
          {item}
        </li>
      ))}
    </ul>
  );
}