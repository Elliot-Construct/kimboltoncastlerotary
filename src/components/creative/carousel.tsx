"use client";

import type { ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "./use-reduced-motion";
import { cn } from "@/lib/utils";

/**
 * Carousel foundation (Embla Carousel, MIT — https://www.embla-carousel.com/).
 * Galleries only where useful. Under prefers-reduced-motion (and before
 * hydration) it renders an accessible static grid fallback — no motion, no
 * autoplay. When motion is allowed, Embla mounts with prev/next controls;
 * the slides remain a ul/li list either way.
 */
export function Carousel({
  slides,
  className = "",
  label = "Photo carousel",
}: {
  slides: ReactNode[];
  className?: string;
  label?: string;
}) {
  const reduced = useReducedMotion();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "start",
    skipSnaps: false,
  });

  if (reduced || slides.length === 0) {
    return (
      <ul
        data-creative="carousel"
        data-carousel-mode="static"
        className={cn(
          "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3",
          className,
        )}
      >
        {slides.map((slide, i) => (
          <li key={i}>{slide}</li>
        ))}
      </ul>
    );
  }

  return (
    <div
      data-creative="carousel"
      data-carousel-mode="embla"
      role="group"
      aria-label={label}
    >
      <div className="overflow-hidden" ref={emblaRef}>
        <ul className="flex touch-pan-y">
          {slides.map((slide, i) => (
            <li
              key={i}
              className="min-w-0 flex-[0_0_85%] pl-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]"
            >
              {slide}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          aria-label="Previous slide"
          className="rounded-full border border-border bg-card p-2 text-charcoal hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          aria-label="Next slide"
          className="rounded-full border border-border bg-card p-2 text-charcoal hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}