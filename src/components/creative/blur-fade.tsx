"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Blur Fade foundation (Magic UI blur-fade, adapted).
 * Reveals children once when scrolled into view; fully visible without JS
 * or under prefers-reduced-motion.
 */
export function BlurFade({
  children,
  className = "",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const shown = reduced || visible;

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <div
      ref={ref}
      data-creative="blur-fade"
      className={cn(
        "transition-all duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]",
        shown || reduced
          ? "opacity-100 blur-0"
          : "opacity-0 blur-sm",
        className,
      )}
      style={shown && !reduced ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
}