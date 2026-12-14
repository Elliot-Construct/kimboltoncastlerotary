"use client";

import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Focus Cards foundation (Aceternity UI focus-cards, adapted).
 * Hover and keyboard focus drive the same elevated state — no hover-only content.
 */
export function FocusCard({
  href,
  title,
  children,
  className = "",
}: {
  href: string;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const [active, setActive] = useState(false);
  return (
    <a
      href={href}
      data-creative="focus-card"
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      className={cn(
        "block rounded-lg border border-border bg-card p-6 text-card-foreground",
        "transition-transform duration-[var(--motion-duration-fast)] ease-[var(--motion-ease-out)]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]",
        active && "-translate-y-1 shadow-lg",
        className,
      )}
    >
      <h3 className="font-[var(--font-editorial)] text-lg">{title}</h3>
      <div className="mt-2 text-sm text-muted-foreground">{children}</div>
    </a>
  );
}