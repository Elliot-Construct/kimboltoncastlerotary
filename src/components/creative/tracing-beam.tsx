"use client";

import { useReducedMotion } from "./use-reduced-motion";

/**
 * Tracing Beam foundation (Aceternity UI tracing-beam, adapted).
 * Decorative SVG beam that traces along a path; static under reduced motion.
 */
export function TracingBeam({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  return (
    <svg
      aria-hidden="true"
      data-creative="tracing-beam"
      className={className}
      viewBox="0 0 4 200"
      preserveAspectRatio="none"
      fill="none"
    >
      <line x1="2" y1="0" x2="2" y2="200" stroke="var(--border)" strokeWidth="2" />
      <line
        x1="2"
        y1="0"
        x2="2"
        y2="200"
        stroke="var(--brand-gold)"
        strokeWidth="2"
        strokeDasharray="40 160"
        strokeDashoffset={reduced ? 0 : undefined}
      >
        {!reduced && (
          <animate
            attributeName="stroke-dashoffset"
            from="200"
            to="0"
            dur="4s"
            repeatCount="indefinite"
          />
        )}
      </line>
    </svg>
  );
}