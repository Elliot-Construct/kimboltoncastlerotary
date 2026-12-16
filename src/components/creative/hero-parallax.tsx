"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Hero Parallax foundation (Aceternity UI hero-parallax, adapted).
 * Single-layer parallax over an authentic image; offset disabled under
 * prefers-reduced-motion. Children render over the image in normal flow.
 *
 * Layer architecture (W6 brief §5.1): the image is the background layer,
 * `overlay` is a full-region layer (absolute, inset-0) painted over the
 * image but under the content, and children are the constrained foreground.
 * The overlay must never be applied to the inner content container.
 */
export function HeroParallax({
  src,
  alt,
  overlay,
  children,
  className = "",
  imageClassName = "",
}: {
  src: string;
  alt: string;
  overlay?: ReactNode;
  children: ReactNode;
  className?: string;
  imageClassName?: string;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);


  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced) { el.style.removeProperty("--hero-offset"); return; }
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const rect = el.getBoundingClientRect();
        const max = rect.height * 0.048;
        el.style.setProperty("--hero-offset", `${Math.max(-max, Math.min(max, -rect.top * 0.15))}px`);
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
      {/* Image layer. `imageClassName` styles this wrapper (entrance
          animation lives here so it never fights the parallax transform,
          which is applied to the img itself). */}
      <div className={`absolute inset-0 ${imageClassName}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          className="kcrc-hero-photo h-full w-full object-cover md:object-[50%_18%] motion-safe:transform-[translateY(var(--hero-offset,0px))_scale(1.1)]"
          fetchPriority="high"
        />
      </div>
      {/* Full-width overlay layer: spans the whole hero region, never the
          inner content container (W6 brief §5.1). */}
      {overlay ? (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {overlay}
        </div>
      ) : null}
      <div className="relative">{children}</div>
    </div>
  );
}