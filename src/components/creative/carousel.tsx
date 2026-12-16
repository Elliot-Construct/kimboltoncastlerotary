"use client";

import type { ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "./use-reduced-motion";
import { cn } from "@/lib/utils";

/** One stable photo rail before and after hydration, with native scrolling
 * until Embla is ready. Reduced-motion controls jump directly to each slide. */
export function Carousel({ slides, className = "", label = "Photo carousel" }: {
  slides: ReactNode[];
  className?: string;
  label?: string;
}) {
  const reduced = useReducedMotion();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "start",
    skipSnaps: false,
    watchDrag: !reduced,
  });

  if (slides.length === 0) return null;
  return (
    <div data-creative="carousel" data-carousel-mode={reduced ? "static" : "embla"} role="group" aria-label={label} className={className}>
      <div className={cn("snap-x snap-mandatory", emblaApi ? "overflow-hidden" : "overflow-x-auto")} ref={emblaRef}>
        <ul className="flex touch-pan-y">
          {slides.map((slide, i) => (
            <li key={i} className="min-w-0 flex-[0_0_85%] snap-start pr-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]">
              {slide}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-3 flex items-center justify-end gap-2">
        <button type="button" onClick={() => emblaApi?.scrollPrev(reduced)} aria-label="Previous slide" className="rounded-full border border-border bg-card p-2 text-charcoal hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" onClick={() => emblaApi?.scrollNext(reduced)} aria-label="Next slide" className="rounded-full border border-border bg-card p-2 text-charcoal hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue">
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
