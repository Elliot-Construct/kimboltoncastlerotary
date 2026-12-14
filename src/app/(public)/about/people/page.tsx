import type { Metadata } from "next";
import { connection } from "next/server";
import { Breadcrumbs } from "@/components/sections/breadcrumbs";
import { RelatedLinks } from "@/components/sections/related-links";
import Link from "next/link";
import { PageHeader } from "@/components/sections/page-header";
import { getPeople } from "@/lib/content/access";
import { PEOPLE } from "@/lib/content/data";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Our People",
  description:
    "Approved officers and member profiles of Kimbolton Castle Rotary Club.",
};

/**
 * W5E §12: published, consented profiles come from the CMS; the static
 * officer list is the degraded fallback when the CMS is unreachable.
 */
export default async function PeoplePage() {
  await connection();
  const cmsPeople = await getPeople();
  const people = cmsPeople.length > 0 ? cmsPeople : PEOPLE;

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-6">
        <Breadcrumbs
          items={[
            { href: "/", label: "Home" },
            { href: "/about", label: "About Us" },
            { label: "Our people" },
          ]}
        />
      </div>
      <PageHeader
        title="Our people"
        lede="The officers and members who keep the club working. Profiles are published only with consent."
      />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <ul className="divide-y divide-border">
          {people.map((person) => (
            <li key={`${person.role}-${person.name}`} className="py-4">
              <p className="font-medium text-deep-navy">{person.name}</p>
              <p className="text-sm text-charcoal">
                {person.role}
                {person.term ? ` · ${person.term}` : ""}
              </p>
              {person.bio ? (
                <p className="mt-1 text-sm text-charcoal">{person.bio}</p>
              ) : null}
            </li>
          ))}
        </ul>
        <p className="mt-8 text-sm text-muted-foreground">
          Officer names and member profiles are confirmed by the committee
          before publication;          consented member stories appear in{" "}
          <Link href="/news" className="text-brand-blue hover:underline">
            News &amp; Stories
          </Link>
          .
        </p>
      <RelatedLinks
        title="Keep exploring"
        links={[
          { href: "/about/rotary", label: "What is Rotary?" },
          { href: "/about/meetings", label: "Meetings and visits" },
          { href: "/get-involved", label: "Get involved" },
        ]}
      />
      </div>
    </>
  );
}