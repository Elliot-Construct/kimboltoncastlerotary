"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Photographic discovery tile per the W5 brief §9 and W6 brief §6.3/§7:
 * where / why / what copy over an authentic club photograph. Hover and
 * keyboard focus drive the same elevated state (no hover-only discovery);
 * the whole tile is one link, so touch and keyboard reach it natively.
 *
 * Photographic art direction (W6 §7.2):
 * - `focal` / `focalSm` set per-image object-position (faces kept in frame);
 * - `aspect` picks the crop ratio so portrait photographs are not forced
 *   into landscape tiles;
 * - captions stay a restrained sans-serif meta line (§7.4).
 */
export function PhotoTile({
  href,
  src,
  alt,
  title,
  where,
  why,
  what,
  caption,
  credit,
  className = "",
  span,
  gridArea,
  imageAspect,
  aspect = "16/9",
  focal,
  focalSm,
  sizes = "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
}: {
  href: string;
  src: string;
  alt: string;
  title: string;
  where: string;
  why: string;
  what: string;
  caption?: string;
  credit?: string;
  className?: string;
  span?: "wide" | "tall" | "full";
  /** Explicit grid area name when parent BentoGrid uses layout="areas". */
  gridArea?: string;
  /** Overrides the aspect class, e.g. "fill" for feature cells. */
  imageAspect?: string;
  /** Crop ratio for the photo area; pick per photograph, not by habit. */
  aspect?: "16/9" | "4/3" | "1/1" | "3/4" | "21/9";
  /** object-position from the sm breakpoint up, e.g. "50% 30%". */
  focal?: string;
  /** object-position below the sm breakpoint (mobile crop). */
  focalSm?: string;
  sizes?: string;
}) {
  const [active, setActive] = useState(false);
  // grid-area belongs on the grid item (the Link) only; the fill-positioned
  // Image must not repeat it, or area locators match the tile twice.
  const focalStyle = {
    "--focal": focal,
    "--focal-sm": focalSm,
  } as CSSProperties;
  return (
    <Link
      href={href}
      data-span={span}
      style={gridArea ? { gridArea } : undefined}
      data-creative="photo-tile"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className={cn(
        "group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground",
        "transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-out)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]",
        active && "-translate-y-1 shadow-lg",
        className,
      )}
    >
      <div
        className={cn(
          "relative w-full overflow-hidden bg-muted",
          imageAspect === "fill" ? "aspect-video lg:aspect-auto lg:min-h-0 lg:flex-1" : undefined,
          imageAspect !== "fill" && aspect === "16/9" && "aspect-[16/9]",
          imageAspect !== "fill" && aspect === "4/3" && "aspect-[4/3]",
          imageAspect !== "fill" && aspect === "1/1" && "aspect-square",
          imageAspect !== "fill" && aspect === "3/4" && "aspect-[3/4]",
          imageAspect !== "fill" && aspect === "21/9" && "aspect-[21/9]",
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          style={focalStyle}
          className="kcrc-focal object-cover transition-transform duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
        />
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-card-title font-semibold text-deep-navy group-hover:underline group-focus-visible:underline">
          {title}
        </h3>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-brand-blue">
          {where}
        </p>
        <p className="mt-2 text-sm text-charcoal">{why}</p>
        <p className="mt-1 text-sm text-charcoal">{what}</p>
        {caption || credit ? (
          <p className="mt-auto pt-3 text-xs text-charcoal">
            {caption ? `${caption}. ` : ""}
            {credit ? `Photo: ${credit}` : ""}
          </p>
        ) : null}
      </div>
    </Link>
  );
}

/** Small caption/credit line for standalone photographs. */
export function PhotoCredit({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("text-xs text-muted-foreground", className)}>{children}</p>
  );
}