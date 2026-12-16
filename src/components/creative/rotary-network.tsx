"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Rotary Beyond Kimbolton network graphic (W6 brief §11).
 *
 * Replaces the broken thin-line Animated Beam with a comprehensible
 * organisational map: Kimbolton Castle Rotary Club → District 1070 →
 * Rotary Great Britain & Ireland → Rotary International. Nodes, labels
 * and connector lines are static and fully readable before any animation
 * and under prefers-reduced-motion; the only motion is a slow gold beam
 * travelling along each connector, which never implies live technical
 * connectivity or feed health.
 *
 * Horizontal composition at md and above; vertical stack below md so
 * labels stay legible at phone widths.
 */

const NODES = [
  { lines: ["Kimbolton Castle", "Rotary Club"], sub: "Our club · Kimbolton" },
  { lines: ["District 1070"], sub: "Rotary in the East Midlands" },
  { lines: ["Rotary GB&I"], sub: "Great Britain & Ireland" },
  { lines: ["Rotary International"], sub: "Worldwide" },
] as const;

const ARIA_LABEL =
  "Kimbolton Castle Rotary Club is part of Rotary in the East Midlands, District 1070, which is part of Rotary Great Britain & Ireland, which is part of Rotary International.";

function Node({ cx, cy, r = 30 }: { cx: number; cy: number; r?: number }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--white)" stroke="var(--brand-royal)" strokeWidth="3" />
      <circle cx={cx} cy={cy} r={r - 9} fill="none" stroke="var(--brand-gold)" strokeWidth="2.5" />
      <circle cx={cx} cy={cy} r="4.5" fill="var(--brand-royal)" />
    </g>
  );
}

export function RotaryNetwork({ className = "" }: { className?: string }) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (reduced || !ref.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.15 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);

  // Horizontal layout: nodes on a rail, labels beneath.
  const hx = [130, 390, 650, 910];
  const hy = 84;
  const r = 30;
  const lineH = 25;

  // Vertical layout: nodes stacked, labels to the right.
  const vx = 44;
  const vy = [70, 210, 350, 490];

  return (
    <div ref={ref} data-creative="rotary-network" className={className}>
      {/* Desktop / tablet: horizontal rail */}
      <svg
        role="img"
        aria-label={ARIA_LABEL}
        viewBox="0 0 1040 240"
        fill="none"
        className="hidden w-full md:block"
      >
        {/* Connector lines (static, always visible) */}
        {hx.slice(0, -1).map((x, i) => (
          <line
            key={`h-line-${i}`}
            x1={x + r}
            y1={hy}
            x2={hx[i + 1] - r}
            y2={hy}
            stroke="var(--border)"
            strokeWidth="2.5"
          />
        ))}
        {/* Travelling beams (decorative; suppressed under reduced motion) */}
        {visible && !reduced &&
          hx.slice(0, -1).map((x, i) => (
            <circle
              key={`h-beam-${i}`}
              // Initial position = path start, so the beam is parked on the
              // connector line before its staggered begin, not at the origin.
              cx={x + r}
              cy={hy}
              r="5"
              fill="var(--brand-gold)"
            >
              <animateMotion
                dur="2.6s"
                begin={`${i * 0.85}s`}
                repeatCount="1"
                path={`M0,0 H${hx[i + 1] - x - 2 * r}`}
              />
            </circle>
          ))}
        {NODES.map((node, i) => {
          let y = hy + r + 32;
          return (
            <g key={node.lines.join(" ")}>
              <Node cx={hx[i]} cy={hy} r={r} />
              {node.lines.map((line) => {
                const ty = y;
                y += lineH;
                return (
                  <text
                    key={line}
                    x={hx[i]}
                    y={ty}
                    textAnchor="middle"
                    fill="var(--deep-navy)"
                    fontSize="21"
                    fontWeight="600"
                    fontFamily="var(--font-sans)"
                  >
                    {line}
                  </text>
                );
              })}
              <text
                x={hx[i]}
                y={y + 4}
                textAnchor="middle"
                fill="var(--charcoal)"
                fontSize="16.5"
                fontFamily="var(--font-sans)"
              >
                {node.sub}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Mobile: vertical stack, labels beside nodes */}
      <svg
        role="img"
        aria-label={ARIA_LABEL}
        viewBox="0 0 340 560"
        fill="none"
        className="w-full md:hidden"
      >
        {vy.slice(0, -1).map((y, i) => (
          <line
            key={`v-line-${i}`}
            x1={vx}
            y1={y + r}
            x2={vx}
            y2={vy[i + 1] - r}
            stroke="var(--border)"
            strokeWidth="2.5"
          />
        ))}
        {visible && !reduced &&
          vy.slice(0, -1).map((y, i) => (
            <circle
              key={`v-beam-${i}`}
              cx={vx}
              cy={y + r}
              r="5"
              fill="var(--brand-gold)"
            >
              <animateMotion
                dur="2.6s"
                begin={`${i * 0.85}s`}
                repeatCount="1"
                path={`M0,0 V${vy[i + 1] - y - 2 * r}`}
              />
            </circle>
          ))}
        {NODES.map((node, i) => {
          let y = vy[i] - 8;
          return (
            <g key={node.lines.join(" ")}>
              <Node cx={vx} cy={vy[i]} r={r} />
              {node.lines.map((line) => {
                const ty = y;
                y += 23;
                return (
                  <text
                    key={line}
                    x={vx + r + 16}
                    y={ty}
                    fill="var(--deep-navy)"
                    fontSize="19"
                    fontWeight="600"
                    fontFamily="var(--font-sans)"
                  >
                    {line}
                  </text>
                );
              })}
              <text
                x={vx + r + 16}
                y={y + 2}
                fill="var(--charcoal)"
                fontSize="15"
                fontFamily="var(--font-sans)"
              >
                {node.sub}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}