import Image from "next/image";
import Link from "next/link";
import {
  CLUB,
  EXTERNAL_LINKS,
  PRIMARY_NAV,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/lib/content/site";

/** Static year: Cache Components blocks Date.now()/new Date() at prerender. */
const FOOTER_YEAR = 2026;

const EXPLORE_LINKS = [
  ...PRIMARY_NAV.map(({ href, label }) => ({ href, label })),
  { href: "/news", label: "News & Stories" },
  { href: "/whats-on", label: "What's On" },
];

const ROTARY_CHARITY_LINKS = [
  { href: "/charitable-trust", label: "Our Charitable Trust" },
  { href: "/charitable-trust/reports", label: "Trust Reports" },
  { href: "/country-fayre", label: "Country Fayre" },
];

const POLICY_LINKS = [
  { href: "/privacy", label: "Privacy" },
  { href: "/cookies", label: "Cookies" },
  { href: "/accessibility", label: "Accessibility" },
  { href: "/safeguarding", label: "Safeguarding" },
];

const linkClass =
  "hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold";

/**
 * Site footer per the W6 brief §13: compact four-group desktop layout
 * (Club / Explore / Rotary and charity / Policies) with charity registration
 * and copyright; on small screens the groups collapse into accessible
 * expandable sections while the legal bar stays visible.
 */
export function SiteFooter() {
  return (
    <footer className="kcrc-footer border-t-4 border-brand-gold bg-deep-navy text-ivory">
      {/* Desktop: compact four-column grid. */}
      <div className="kcrc-container hidden gap-10 py-12 lg:grid lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Image
            src="/brand/kimbolton-castle-rotary-logo.svg"
            alt=""
            width={139}
            height={48}
            className="h-14 w-auto rounded-md bg-white p-2"
          />
          <p className="mt-4 max-w-xs text-sm text-ivory/80">{SITE_TAGLINE}</p>
          <p className="mt-3 max-w-xs text-sm text-ivory/70">
            {CLUB.district}. Charitable arm: {CLUB.charity.trustName}.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/contact" className={linkClass}>
              Contact the club
            </Link>
          </p>
        </div>
        <FooterGroup title="Explore" links={EXPLORE_LINKS} />
        <div>
          <FooterGroupTitle>Rotary and charity</FooterGroupTitle>
          <ul className="mt-3 space-y-2 text-sm">
            {ROTARY_CHARITY_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a href={EXTERNAL_LINKS.rotaryInternational} className={linkClass}>
                Rotary International ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.rotaryGbI} className={linkClass}>
                Rotary GB&amp;I ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.district1070} className={linkClass}>
                District 1070 ↗
              </a>
            </li>
          </ul>
        </div>
        <FooterGroup title="Policies" links={POLICY_LINKS} />
      </div>

      {/* Mobile/tablet: compact stack with expandable groups. */}
      <div className="kcrc-container py-8 lg:hidden">
        <Image
          src="/brand/kimbolton-castle-rotary-logo.svg"
          alt=""
          width={139}
          height={48}
          className="h-12 w-auto rounded-md bg-white p-2"
        />
        <p className="mt-3 text-sm text-ivory/80">{SITE_TAGLINE}</p>
        <div className="mt-5 divide-y divide-ivory/15 border-y border-ivory/15">
          <FooterDisclosure title="Explore" links={EXPLORE_LINKS} />
          <FooterDisclosure title="Rotary and charity">
            {ROTARY_CHARITY_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a href={EXTERNAL_LINKS.rotaryInternational} className={linkClass}>
                Rotary International ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.rotaryGbI} className={linkClass}>
                Rotary GB&amp;I ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.district1070} className={linkClass}>
                District 1070 ↗
              </a>
            </li>
          </FooterDisclosure>
          <FooterDisclosure title="Policies" links={POLICY_LINKS} />
        </div>
        <p className="mt-5 text-sm">
          <Link href="/contact" className={linkClass}>
            Contact the club
          </Link>
        </p>
      </div>

      {/* Legal bar: always visible, compact. */}
      <div className="border-t border-ivory/15">
        <p className="kcrc-container py-4 text-meta text-ivory/70">
          © {FOOTER_YEAR} {SITE_NAME}. Registered charity no.{" "}
          {CLUB.charity.registeredCharityNumber} (through the Charitable
          Trust).
        </p>
      </div>
    </footer>
  );
}

function FooterGroupTitle({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-meta font-semibold uppercase tracking-[0.08em] text-ivory/70">
      {children}
    </p>
  );
}

function FooterGroup({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <div>
      <FooterGroupTitle>{title}</FooterGroupTitle>
      <ul className="mt-3 space-y-2 text-sm">
        {links.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className={linkClass}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FooterDisclosure({
  title,
  links,
  children,
}: {
  title: string;
  links?: readonly { href: string; label: string }[];
  children?: React.ReactNode;
}) {
  return (
    <details className="group py-1">
      <summary className="flex cursor-pointer list-none items-center justify-between py-2.5 text-meta font-semibold uppercase tracking-[0.08em] text-ivory/70 [&::-webkit-details-marker]:hidden">
        {title}
        <span
          aria-hidden="true"
          className="transition-transform group-open:rotate-180"
        >
          ▾
        </span>
      </summary>
      <ul className="space-y-2 pb-3 text-sm">
        {links?.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} className={linkClass}>
              {label}
            </Link>
          </li>
        ))}
        {children}
      </ul>
    </details>
  );
}