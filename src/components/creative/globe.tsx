"use client";

import { useMemo } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Globe foundation (Magic UI globe, adapted).
 * Use only where it contributes meaningful information (Rotary global reach).
 * Decorative; rotation stops under prefers-reduced-motion.
 */
export function Globe({
  size = 320,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const points = useMemo(() => {
    const out: { x: number; y: number }[] = [];
    const n = 90;
    for (let i = 0; i < n; i++) {
      // fibonacci sphere projected to 2D
      const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const x = size / 2 + (size / 2.4) * Math.sin(phi) * Math.cos(theta);
      const y = size / 2 + (size / 2.4) * Math.cos(phi);
      out.push({ x, y });
    }
    return out;
  }, [size]);

  return (
    <svg
      aria-hidden="true"
      data-creative="globe"
      className={className}
      viewBox={`0 0 ${size} ${size}`}
      role="presentation"
    >
      <circle cx={size / 2} cy={size / 2} r={size / 2.2} fill="none" stroke="var(--border)" />
      <g style={reduced ? undefined : { animation: "kcrc-spin 40s linear infinite", transformOrigin: "center" }}>
        {points.map((p, i) => (
          <circle key={i} cx={p.x} cy={p.y} r="1.4" fill="var(--brand-gold)" opacity="0.7" />
        ))}
      </g>
    </svg>
  );
}