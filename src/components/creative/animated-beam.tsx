"use client";

import { useReducedMotion } from "./use-reduced-motion";

/**
 * Animated Beam foundation (Magic UI animated-beam, adapted).
 * Decorative connector beam; hidden/static under reduced motion.
 */
export function AnimatedBeam({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  if (reduced) {
    return (
      <svg aria-hidden="true" data-creative="animated-beam" className={className} viewBox="0 0 100 4" fill="none">
        <line x1="0" y1="2" x2="100" y2="2" stroke="var(--brand-blue)" strokeWidth="1.5" opacity="0.4" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" data-creative="animated-beam" className={className} viewBox="0 0 100 4" fill="none">
      <line x1="0" y1="2" x2="100" y2="2" stroke="var(--border)" strokeWidth="1.5" />
      <circle r="1.6" fill="var(--brand-gold)">
        <animateMotion dur="3s" repeatCount="indefinite" path="M0,2 L100,2" />
      </circle>
    </svg>
  );
}