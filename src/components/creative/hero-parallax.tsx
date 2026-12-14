"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Hero Parallax foundation (Aceternity UI hero-parallax, adapted).
 * Single-layer parallax over an authentic image; offset disabled under
 * prefers-reduced-motion. Children render over the image in normal flow.
 */
export function HeroParallax({
  src,
  alt,
  children,
  className = "",
}: {
  src: string;
  alt: string;
  children: ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const rect = el.getBoundingClientRect();
        setOffset(Math.max(-80, Math.min(80, -rect.top * 0.15)));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [reduced]);

  return (
    <div
      ref={ref}
      className={`relative overflow-hidden ${className}`}
      data-creative="hero-parallax"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
        style={reduced ? undefined : { transform: `translateY(${offset}px) scale(1.1)` }}
      />
      <div className="relative">{children}</div>
    </div>
  );
}