"use client";

import { useCallback, useSyncExternalStore, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useReducedMotion } from "./use-reduced-motion";
import { cn } from "@/lib/utils";

/** One stable photographic rail, with native scrolling before hydration,
 * keyboard-accessible controls, and immediate reduced-motion navigation. */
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

  const subscribe = useCallback((callback: () => void) => {
    if (!emblaApi) return () => {};
    emblaApi.on("select", callback).on("reInit", callback);
    return () => { emblaApi.off("select", callback).off("reInit", callback); };
  }, [emblaApi]);
  const snapshot = useCallback(() => {
    if (!emblaApi) return "0:0";
    return `${emblaApi.selectedScrollSnap() + 1}:${emblaApi.scrollSnapList().length}`;
  }, [emblaApi]);
  const [position, count] = useSyncExternalStore(subscribe, snapshot, () => "0:0").split(":").map(Number);

  if (slides.length === 0) return null;
  return (
    <div data-creative="carousel" data-carousel-mode={reduced ? "static" : "embla"} role="group" aria-label={label} className={className}>
      <div className={cn("snap-x snap-mandatory rounded-2xl", emblaApi ? "overflow-hidden" : "overflow-x-auto")} ref={emblaRef}>
        <ul className="flex touch-pan-y">
          {slides.map((slide, i) => (
            <li key={i} className="min-w-0 flex-[0_0_85%] snap-start pr-4 sm:flex-[0_0_50%] lg:flex-[0_0_33.333%]">
              {slide}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-4 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-border" aria-hidden="true">
          <div className="h-full rounded-full bg-brand-royal motion-safe:transition-[width] motion-safe:duration-300" style={{ width: count ? `${100 * position / count}%` : "25%" }} />
        </div>
        <span className="min-w-12 text-right text-meta tabular-nums text-charcoal" aria-live="polite">{count ? `${position} / ${count}` : ""}</span>
        <button type="button" disabled={!emblaApi || position <= 1} onClick={() => emblaApi?.scrollPrev(reduced)} aria-label="Previous slide" className="grid size-11 place-items-center rounded-full border border-border bg-card text-brand-royal transition-colors hover:bg-secondary disabled:opacity-45 disabled:hover:bg-card">
          <ChevronLeft aria-hidden="true" />
        </button>
        <button type="button" disabled={!emblaApi || position >= count} onClick={() => emblaApi?.scrollNext(reduced)} aria-label="Next slide" className="grid size-11 place-items-center rounded-full border border-brand-royal bg-brand-royal text-white transition-colors hover:bg-deep-navy disabled:opacity-45">
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
