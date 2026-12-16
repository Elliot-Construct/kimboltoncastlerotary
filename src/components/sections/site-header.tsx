"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CONTACT_CTA, PRIMARY_NAV } from "@/lib/content/site";
import { cn } from "@/lib/utils";

/**
 * Site header per the W6 brief §12: logo only (links home — no duplicated
 * club-name text beside it), exactly four primary nav links, a gold Contact
 * CTA, and a mobile menu with the same structure. Open Sans throughout via
 * the global font-sans stack. The active page is marked with aria-current and
 * a gold underline so the indicator is never colour-only.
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
    pathname === href || pathname.startsWith(`${href}/`) ||
    (href === "/news-and-events" && ["/news", "/whats-on", "/country-fayre"].some((route) => pathname === route || pathname.startsWith(`${route}/`)));

  const linkClass = (href: string) =>
    cn(
      "rounded-full px-4 py-2.5 text-nav font-semibold text-charcoal transition-colors hover:bg-secondary/70 hover:text-brand-navy",
      "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
      isActive(href) &&
        "bg-secondary/70 font-semibold text-brand-navy underline decoration-brand-gold decoration-2 underline-offset-[6px]",
    );

  return (
    <header className="kcrc-header sticky top-0 z-40 border-b border-border/70 bg-card/95 backdrop-blur-md">
      <div className="kcrc-container flex min-h-[var(--header-height)] items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          aria-label="Kimbolton Castle Rotary Club — home"
        >
          <Image
            src="/brand/kimbolton-castle-rotary-logo.svg"
            alt=""
            width={139}
            height={48}
            priority
            className="h-12 w-auto shrink-0"
          />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {PRIMARY_NAV.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : isActive(href) ? "location" : undefined}
                  className={linkClass(href)}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            className="hidden min-h-11 rounded-full bg-brand-gold px-6 font-semibold text-deep-navy hover:bg-brand-gold/85 sm:inline-flex"
          >
            <Link href={CONTACT_CTA.href}>{CONTACT_CTA.label}</Link>
          </Button>
          <Button
            ref={toggleRef}
            variant="outline"
            size="icon"
            className="lg:hidden size-11 rounded-full"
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
        inert={!open}
        aria-hidden={!open}
        className={cn("absolute inset-x-0 top-full border-b border-border bg-card shadow-lg lg:hidden motion-safe:transition-[opacity,transform] motion-safe:duration-200", open ? "translate-y-0 opacity-100" : "invisible pointer-events-none -translate-y-2 opacity-0")}
      >
        <nav aria-label="Mobile">
          <ul className="kcrc-container py-2">
            {PRIMARY_NAV.map(({ href, label }) => (
              <li key={href} className="border-b border-border/60 last:border-0">
                <Link
                  href={href}
                  aria-current={pathname === href ? "page" : isActive(href) ? "location" : undefined}
                  className={cn(
                    "block rounded-lg px-4 py-3 text-base",
                    isActive(href)
                      ? "bg-secondary/70 font-semibold text-brand-navy underline decoration-brand-gold decoration-2 underline-offset-[6px]"
                      : "text-charcoal hover:text-brand-navy",
                    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue",
                  )}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </Link>
              </li>
            ))}
            <li className="py-3">
              <Link
                href={CONTACT_CTA.href}
                className="block rounded-xl bg-brand-gold px-4 py-3 text-base font-semibold text-deep-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                onClick={() => setOpen(false)}
              >
                {CONTACT_CTA.label}
              </Link>
            </li>
          </ul>
        </nav>
      </div>

    </header>
  );
}