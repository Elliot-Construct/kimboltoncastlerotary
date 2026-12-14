import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  EventCard,
  NewsCard,
  ProjectCard,
} from "@/components/sections/cards";
import {
  AREAS_OF_WORK,
  EXTERNAL_LINKS,
  SITE_TAGLINE,
} from "@/lib/content/site";
import {
  getPublishedNews,
  getPublishedProjects,
  getPublicEvents,
  getSiteSettings,
} from "@/lib/content/access";
import {
  featuredProjects,
  newsBySource,
  upcomingEvents,
} from "@/lib/content/data";
import { todayIso } from "@/lib/format";

/**
 * Homepage per PLAN §4 sequence items 2–10 (header/footer come from the
 * (public) layout). Bento grid for the four areas of work; motion-free
 * composition so reduced-motion is honoured by default.
 *
 * W5E §12.6/§6: featured content is CMS-driven where available — editor
 * selections from the site-settings global plus published news/events —
 * with the static registry as the degraded fallback so the approved design
 * never breaks when the CMS is unreachable.
 */
export default async function HomePage() {
  const today = todayIso();
  const [settings, cmsNews, cmsEvents, cmsProjects] = await Promise.all([
    getSiteSettings(),
    getPublishedNews({ limit: 10 }),
    getPublicEvents({ limit: 50 }),
    getPublishedProjects({ limit: 100 }),
  ]);

  const staticEvents = upcomingEvents(today);
  // CMS events first (editor-curated order), then any static ones not in CMS.
  const cmsUpcoming = cmsEvents.filter((e) => e.startsAt >= today && !e.cancelled);
  const cmsSlugs = new Set(cmsUpcoming.map((e) => e.slug));
  const events = [...cmsUpcoming, ...staticEvents.filter((e) => !cmsSlugs.has(e.slug))].slice(0, 3);

  const staticClubNews = newsBySource("club");
  const cmsNewsSlugs = new Set(cmsNews.map((n) => n.slug));
  const clubNews = [
    ...cmsNews.slice(0, 2),
    ...staticClubNews.filter((n) => !cmsNewsSlugs.has(n.slug)),
  ].slice(0, 2);
  const widerNews = newsBySource("all")
    .filter((n) => n.source !== "club")
    .slice(0, 3);

  // Editor-selected featured projects win; otherwise CMS published projects
  // flagged featured; otherwise the static featured registry.
  const featuredSlugs = settings.featuredProjectSlugs;
  const featured =
    featuredSlugs.length > 0
      ? cmsProjects.filter((p) => featuredSlugs.includes(p.slug))
      : cmsProjects.length > 0
        ? cmsProjects.slice(0, 3)
        : featuredProjects();

  return (
    <>
      {/* 2. Hero */}
      <section className="bg-deep-navy text-ivory" aria-labelledby="hero-heading">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:py-24">
          <h1
            id="hero-heading"
            className="font-heading text-4xl font-bold sm:text-5xl"
          >
            {settings.tagline || SITE_TAGLINE}
          </h1>
          <p className="mt-4 max-w-prose text-lg text-ivory/90">
            Kimbolton Castle Rotary Club is a community of neighbours serving
            Kimbolton and beyond — local projects, young people, the
            environment and international aid, all funded by our work and the
            annual Country Fayre.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/get-involved/join">Join us</Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="border-ivory/40 bg-transparent text-ivory hover:bg-ivory/10 hover:text-ivory">
              <Link href="/our-work">Discover Our Work</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 3. Intro */}
      <section aria-labelledby="intro-heading" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="intro-heading" className="font-heading text-2xl font-bold text-deep-navy">
          A Rotary club that stays close to home
        </h2>
        <p className="mt-3 max-w-prose text-charcoal">
          We meet in Kimbolton, work in Kimbolton, and reach outward from
          here: from the River Kym to RYLA, from End Plastic Soup to Zambia.
          Our charitable trust runs the Country Fayre, and every pound of
          net proceeds stays close to the causes that need it.
        </p>
      </section>

      {/* 4. Four areas of work — bento composition */}
      <section aria-labelledby="areas-heading" className="mx-auto max-w-6xl px-4 pb-12">
        <h2 id="areas-heading" className="font-heading text-2xl font-bold text-deep-navy">
          Our work in four areas
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AREAS_OF_WORK.map((area, index) => (
            <Link
              key={area.slug}
              href={`/our-work/${area.slug}`}
              className={`group rounded-xl border border-border bg-card p-5 transition-colors hover:border-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${
                index === 0 ? "lg:col-span-2 lg:row-span-2" : ""
              } ${index === 3 ? "lg:col-span-2" : ""}`}
            >
              <h3 className="font-heading text-xl font-semibold text-brand-navy group-hover:underline">
                {area.title}
              </h3>
              <p className="mt-2 text-sm text-charcoal">{area.blurb}</p>
              <span className="mt-3 inline-block text-sm font-medium text-brand-blue">
                Explore {area.title.toLowerCase()} work →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. Charitable impact — dated, source-backed only */}
      <section aria-labelledby="impact-heading" className="border-y border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="impact-heading" className="font-heading text-2xl font-bold text-deep-navy">
            Charitable impact
          </h2>
          <p className="mt-3 max-w-prose text-charcoal">
            The Country Fayre raised more than £30,000 for local young
            people&apos;s causes in 2026 (Kimbolton Country Fayre, official
            site).
            Verified, dated figures for club and trust projects are published
            as trustees approve them — we don&apos;t publish numbers we can&apos;t
            stand behind.
          </p>
          <p className="mt-4">
            <Link
              href="/our-work/impact"
              className="font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              See our impact →
            </Link>
          </p>
        </div>
      </section>

      {/* 6. Featured projects */}
      <section aria-labelledby="featured-heading" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="featured-heading" className="font-heading text-2xl font-bold text-deep-navy">
          Featured projects
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      {/* 7. Country Fayre feature */}
      <section aria-labelledby="fayre-heading" className="border-y border-border bg-accent/15">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2 id="fayre-heading" className="font-heading text-2xl font-bold text-deep-navy">
            The Country Fayre
          </h2>
          <p className="mt-3 max-w-prose text-charcoal">
            Eastern England&apos;s biggest classic car meeting and country fayre,
            held in the grounds of Kimbolton Castle and organised by our
            charitable trust with Bedford Castle Rotary Club. Tickets and
            full visitor information live on the official Fayre site.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/country-fayre">About the Fayre</Link>
            </Button>
            <Button asChild variant="outline">
              <a href={EXTERNAL_LINKS.countryFayre} rel="noopener noreferrer" target="_blank">
                Official Fayre site ↗
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* 8. Upcoming events + meeting invitation */}
      <section aria-labelledby="events-heading" className="mx-auto max-w-6xl px-4 py-12">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="events-heading" className="font-heading text-2xl font-bold text-deep-navy">
            What&apos;s on
          </h2>
          <Link
            href="/whats-on"
            className="text-sm font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Full calendar →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.slug} event={event} />
          ))}
        </div>
        <p className="mt-6 text-charcoal">
          Want to see us in action?{" "}
          <Link
            href="/about/meetings"
            className="font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            Come to a meeting
          </Link>
          .
        </p>
      </section>

      {/* 9. News & Stories — club first, then attributed wider headlines */}
      <section aria-labelledby="news-heading" className="border-t border-border bg-card">
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="news-heading" className="font-heading text-2xl font-bold text-deep-navy">
              News &amp; Stories
            </h2>
            <Link
              href="/news"
              className="text-sm font-medium text-brand-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              All news →
            </Link>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {clubNews.map((item) => (
              <NewsCard key={item.slug} item={item} />
            ))}
          </div>
          <h3 className="mt-8 font-heading text-lg font-semibold text-deep-navy">
            Beyond the club
          </h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {widerNews.map((item) => (
              <NewsCard key={item.slug} item={item} />
            ))}
          </div>
        </div>
      </section>

      {/* 10. Stories + inclusive invitation */}
      <section aria-labelledby="stories-heading" className="mx-auto max-w-6xl px-4 py-12">
        <h2 id="stories-heading" className="font-heading text-2xl font-bold text-deep-navy">
          Members and volunteers
        </h2>
        <p className="mt-3 max-w-prose text-charcoal">
          Rotarians plant crocus bulbs, dig ponds, run quizzes and welcome
          strangers. You don&apos;t need a suit or a schedule — bring a couple of
          hours and a willingness to help. Everyone is welcome at our
          meetings.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/get-involved">Get involved</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </section>
    </>
  );
}