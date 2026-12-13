import Link from "next/link";
import { CLUB, EXTERNAL_LINKS, FOOTER_NAV, SITE_NAME, SITE_TAGLINE } from "@/lib/content/site";

/** Static year: Cache Components blocks Date.now()/new Date() at prerender. */
const FOOTER_YEAR = 2026;

/**
 * Site footer per PLAN §4 homepage item 11: legal identities, charity
 * registration, contact, policies and approved wider Rotary links.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-deep-navy text-ivory">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-heading text-lg font-semibold">{SITE_NAME}</p>
          <p className="mt-2 text-sm text-ivory/80">{SITE_TAGLINE}</p>
          <p className="mt-4 text-sm text-ivory/80">
            {CLUB.district}.
            <br />
            Charitable arm: {CLUB.charity.trustName}, registered charity no.{" "}
            {CLUB.charity.registeredCharityNumber}.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-semibold uppercase tracking-wide text-ivory/70">
            Policies
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            {FOOTER_NAV.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-ivory/70">
            Contact
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/contact" className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                Contact the club
              </Link>
            </li>
            <li>
              <Link href="/get-involved" className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                Get involved
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-ivory/70">
            Wider Rotary
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a href={EXTERNAL_LINKS.rotaryInternational} className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                Rotary International ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.rotaryGbI} className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                Rotary GB&amp;I ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.district1070} className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                District 1070 ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.countryFayre} className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold">
                Country Fayre ↗
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/15">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-ivory/70">
          © {FOOTER_YEAR} {SITE_NAME}. Registered charity no.{" "}
          {CLUB.charity.registeredCharityNumber} (through the Charitable Trust).
        </p>
      </div>
    </footer>
  );
}