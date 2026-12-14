"use client";

import type { ReactNode } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Carousel foundation (Embla Carousel, MIT — https://www.embla-carousel.com/).
 * Galleries only where useful. The embla-carousel-react package is installed by
 * the consuming workstream; until then (and under prefers-reduced-motion) this
 * renders an accessible static grid fallback — no motion, no autoplay.
 */
export function Carousel({
  slides,
  className = "",
}: {
  slides: ReactNode[];
  className?: string;
}) {
  const reduced = useReducedMotion();
  // TODO(consuming-workstream): mount Embla with roving focus + arrow keys
  // when embla-carousel-react is installed and motion is allowed.
  void reduced;
  return (
    <ul data-creative="carousel" className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {slides.map((slide, i) => (
        <li key={i}>{slide}</li>
      ))}
    </ul>
  );
}