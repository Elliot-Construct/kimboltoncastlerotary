"use client";

import { useMemo } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Dotted Map foundation (Magic UI dotted-map, adapted).
 * Decorative dot field illustrating the wider-Rotary network around Kimbolton.
 * Must not imply technical hierarchy or live feed status. Static under reduced motion.
 */
export function DottedMap({
  width = 400,
  height = 220,
  className = "",
}: {
  width?: number;
  height?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const dots = useMemo(() => {
    const out: { x: number; y: number; r: number }[] = [];
    const cols = Math.floor(width / 14);
    const rows = Math.floor(height / 14);
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const x = c * 14 + 7;
        const y = r * 14 + 7;
        // pseudo-random but deterministic dot presence
        const seed = (c * 73 + r * 151) % 97;
        if (seed < 34) out.push({ x, y, r: seed % 3 === 0 ? 1.6 : 1.1 });
      }
    }
    return out;
  }, [width, height]);

  return (
    <svg
      aria-hidden="true"
      data-creative="dotted-map"
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      role="presentation"
    >
      {dots.map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r={d.r}
          fill="var(--brand-blue)"
          opacity={reduced ? 0.5 : 0.35 + (i % 5) * 0.1}
        >
          {!reduced && (
            <animate
              attributeName="opacity"
              values={`${0.3 + (i % 4) * 0.15};0.7;${0.3 + (i % 4) * 0.15}`}
              dur={`${3 + (i % 5)}s`}
              repeatCount="indefinite"
            />
          )}
        </circle>
      ))}
    </svg>
  );
}