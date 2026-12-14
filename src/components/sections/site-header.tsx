"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PRIMARY_NAV, EXTERNAL_LINKS } from "@/lib/content/site";
import { cn } from "@/lib/utils";

/**
 * Site header per PLAN §4 homepage item 1: authorised logo, simple nav,
 * visible Get Involved CTA, responsive keyboard-friendly menu.
 * Country Fayre appears as a prominent feature link, not nav competition.
 */
export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement>(null);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-3 font-semibold text-deep-navy">
          <Image
            src="/brand/kimbolton-castle-rotary-logo.svg"
            alt="Kimbolton Castle Rotary Club"
            width={139}
            height={48}
            priority
            className="h-10 w-auto shrink-0"
          />
          <span className="text-sm leading-tight">
            Kimbolton Castle
            <br />
            Rotary Club
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-4 text-sm">
            {PRIMARY_NAV.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-charcoal hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/country-fayre"
            className="hidden rounded-full border border-brand-gold px-3 py-1.5 text-sm font-medium text-deep-navy hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue md:inline-block"
          >
            Country Fayre
          </Link>
          <Button asChild className="hidden sm:inline-flex">
            <Link href="/get-involved">Get Involved</Link>
          </Button>
          <Button
            ref={toggleRef}
            variant="outline"
            size="icon"
            className="lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </div>

      <div
        id="mobile-nav"
        className={cn("border-t border-border bg-card lg:hidden", !open && "hidden")}
      >
        <nav aria-label="Mobile">
          <ul className="mx-auto max-w-6xl px-4 py-2">
            {PRIMARY_NAV.map(({ href, label }) => (
              <li key={href} className="border-b border-border/60 last:border-0">
                <Link
                  href={href}
                  className="block py-2.5 text-sm text-charcoal hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="py-2.5">
              <Link
                href="/country-fayre"
                className="block text-sm font-medium text-brand-navy"
                onClick={() => setOpen(false)}
              >
                Country Fayre ↗
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* Wider Rotary links live in the header utility area for screen readers */}
      <div className="sr-only">
        <a href={EXTERNAL_LINKS.rotaryInternational}>Rotary International</a>
        <a href={EXTERNAL_LINKS.rotaryGbI}>Rotary Great Britain &amp; Ireland</a>
      </div>
    </header>
  );
}