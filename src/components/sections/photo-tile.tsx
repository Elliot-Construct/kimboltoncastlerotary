"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Photographic discovery tile per the W5 brief §9: where / why / what copy
 * over an authentic club photograph. Hover and keyboard focus drive the same
 * elevated state (no hover-only discovery); the whole tile is one link, so
 * touch and keyboard reach it natively. Optional span keys into BentoGrid's
 * [data-span] selectors.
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
  imageAspect = "aspect-[16/9]",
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
  span?: "wide" | "tall";
  gridArea?: string;
  imageAspect?: string;
  sizes?: string;
}) {
  const [active, setActive] = useState(false);
  return (
    <Link
      href={href}
      data-span={span}
      data-creative="photo-tile"
      style={gridArea ? { gridArea } : undefined}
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
          imageAspect === "fill" ? "min-h-64 flex-1" : imageAspect,
        )}
      >
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)] group-hover:scale-[1.03] group-focus-visible:scale-[1.03]"
        />
      </div>
      <div
        className={cn(
          "flex flex-col p-5",
          // With a fill image the photograph absorbs the cell's slack; the
          // text block stays compact instead of stretching (W6 §6.2).
          imageAspect !== "fill" && "flex-1",
        )}
      >
        <h3 className="font-heading text-card font-semibold text-deep-navy group-hover:underline group-focus-visible:underline">
          {title}
        </h3>
        <p className="mt-1 text-xs font-medium uppercase tracking-wide text-brand-blue">
          {where}
        </p>
        <p className="mt-2 text-sm text-charcoal">{why}</p>
        <p className="mt-1 text-sm text-charcoal">{what}</p>
        {caption || credit ? (
          <p className="mt-auto pt-3 text-xs text-muted-foreground">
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