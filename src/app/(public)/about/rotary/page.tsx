import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import { PageHeader } from "@/components/sections/page-header";
import { EXTERNAL_LINKS } from "@/lib/content/site";

export const metadata: Metadata = {
  title: "What is Rotary?",
  description:
    "What Rotary is, Service Above Self, and how Kimbolton Castle Rotary Club connects to District 1070, GB&I and Rotary International.",
};

export default function AboutRotaryPage() {
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/about", label: "About Us" },
            { label: "What is Rotary?" },
          ]}
        />
      </div>
      <PageHeader
        title="What is Rotary?"
        lede="Rotary is a global network of neighbours who serve their communities and the world."
      />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-12">
        <section aria-labelledby="service-heading">
          <h2 id="service-heading" className="font-heading text-section font-bold text-deep-navy">
            Service Above Self
          </h2>
          <p className="mt-3 text-charcoal">
            Rotary members — business and professional people, and those who
            care about community — find ways to serve. Clubs meet, plan
            projects, and raise funds for local needs and international
            causes alike.
          </p>
        </section>
        <section aria-labelledby="structure-heading">
          <h2 id="structure-heading" className="font-heading text-section font-bold text-deep-navy">
            District, GB&amp;I and International
          </h2>
          <p className="mt-3 text-charcoal">
            Our club belongs to Rotary in the East Midlands, District 1070 —
            around 1,600 Rotarians across 70 clubs covering Leicestershire,
            Northamptonshire, Rutland, southern Lincolnshire and parts of
            Cambridgeshire. District connects us with Rotary Great Britain
            &amp; Ireland, and both connect to Rotary International. These
            links give our local work national and global reach.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <a href={EXTERNAL_LINKS.district1070} className="font-medium text-brand-blue hover:underline">
                District 1070 ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.rotaryGbI} className="font-medium text-brand-blue hover:underline">
                Rotary Great Britain &amp; Ireland ↗
              </a>
            </li>
            <li>
              <a href={EXTERNAL_LINKS.rotaryInternational} className="font-medium text-brand-blue hover:underline">
                Rotary International ↗
              </a>
            </li>
          </ul>
        </section>
      <RelatedLinks
        title="Keep exploring"
        links={[
          { href: "/about/people", label: "Our people" },
          { href: "/about/meetings", label: "Meetings and visits" },
          { href: "/about", label: "About the club" },
        ]}
      />
      </div>
    </>
  );
}