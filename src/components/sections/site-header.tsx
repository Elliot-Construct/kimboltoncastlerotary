"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_CTA, PRIMARY_NAV, EXTERNAL_LINKS } from "@/lib/content/site";
import { cn } from "@/lib/utils";

/**
 * Site header per the W5 brief §6: logo (links home), exactly four primary
 * nav links (About Us, Our Work, News & Events, Get Involved), a Contact CTA
 * button, and a mobile menu with the same structure. No Home item, no
 * dropdowns or mega menus. The active page is marked with aria-current and a
 * visible underline so the indicator is never colour-only.
 */
export function SiteHeader() {
  const [open, setOpen] = React.useState(false);
  const toggleRef = React.useRef<HTMLButtonElement>(null);
  const pathname = usePathname();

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

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const linkClass = (href: string) =>
    cn(
      "py-1 text-sm text-charcoal transition-colors hover:text-brand-navy",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
      isActive(href) &&
        "font-semibold text-brand-navy underline decoration-brand-gold decoration-2 underline-offset-4",
    );

  return (
    <header className="border-b border-border bg-card">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-3 font-semibold text-deep-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          aria-label="Kimbolton Castle Rotary Club — home"
        >
          <Image
            src="/brand/kimbolton-castle-rotary-logo.svg"
            alt=""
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
          <ul className="flex items-center gap-5">
            {PRIMARY_NAV.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isActive(href) ? "page" : undefined}
                  className={linkClass(href)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button asChild className="hidden sm:inline-flex">
            <Link href={CONTACT_CTA.href}>{CONTACT_CTA.label}</Link>
          </Button>
          <Button
            ref={toggleRef}
            variant="outline"
            size="icon"
            className="lg:hidden size-11"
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
                  aria-current={isActive(href) ? "page" : undefined}
                  className={cn(
                    "block py-2.5 text-sm",
                    isActive(href)
                      ? "font-semibold text-brand-navy underline decoration-brand-gold decoration-2 underline-offset-4"
                      : "text-charcoal hover:text-brand-navy",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
                  )}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="py-2.5">
              <Link
                href={CONTACT_CTA.href}
                className="block text-sm font-medium text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                onClick={() => setOpen(false)}
              >
                {CONTACT_CTA.label}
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