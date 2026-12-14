import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { EventCard, ProjectCard } from "@/components/sections/cards";
import { PhotoTile } from "@/components/sections/photo-tile";
import { BentoGrid } from "@/components/creative/bento-grid";
import { HeroParallax } from "@/components/creative/hero-parallax";
import { NumberFlow } from "@/components/creative/number-flow";
import { AnimatedBeam } from "@/components/creative/animated-beam";
import { Carousel } from "@/components/creative/carousel";
import { AREAS_OF_WORK, EXTERNAL_LINKS } from "@/lib/content/site";
import {
  getPublishedNews,
  getPublishedProjects,
  getPublicEvents,
  getSiteSettings,
} from "@/lib/content/access";
import { NEWS } from "@/lib/content/data";
import { todayIso } from "@/lib/format";

// CMS-backed content: no static prerender; revalidate per request.
export const revalidate = 0;

/** Photographic hero image per area of work, from the approved asset register. */
const AREA_IMAGE: Record<string, { src: string; alt: string; caption: string }> = {
  community: {
    src: "/images/rotary/pond-pic-1.jpg",
    alt: "Volunteers in winter coats digging a muddy pond bed with spades, earth pile behind, bare trees and village houses beyond",
    caption: "Club volunteers at the pond restoration dig",
  },
  youth: {
    src: "/images/rotary/ryla-funboats.jpg",
    alt: "Young people in wetsuits and life jackets prepare bright orange-yellow-pink striped training sailboats on the shore of Grafham Water",
    caption: "RYLA 2026 team at the dinghy dock, Grafham Water",
  },
  environment: {
    src: "/images/rotary/young-environmentalist-awards.jpg",
    alt: "Group of about twenty-five people from young children to adults on stone steps of a columned building; front row of girls in yellow shirts hold up white certificates",
    caption: "KCRC Young Environmentalist Awards group",
  },
  international: {
    src: "/images/rotary/zambia-school.png",
    alt: "A group in vibrant chitenge garments and a boy in a red shirt hold a chalkboard sign reading 'THANK YOU ROTARY CLUB KIMBOLTON CASTLE & DISTRICT 1070' in a rural Zambian schoolroom",
    caption: "Thank-you sign at the supported Zambian school",
  },
};

/** Club-life photographs for the Embla carousel (asset register captions). */
const CLUB_LIFE_SLIDES = [
  {
    src: "/images/rotary/quiz-team-2025.jpg",
    alt: "Five smiling quiz team members stand in a community hall, the central member holding a large wooden shield-style award plaque",
    caption: "District Quiz champions, April 2025",
  },
  {
    src: "/images/rotary/burns-night-2022.jpg",
    alt: "A man in formal dinner dress with yellow waistcoat cuts a haggis with a large knife, whisky bottles and toasts beside him, a man in Highland tartan watching in a community hall",
    caption: "Burns Night 2022: the Address to a Haggis",
  },
  {
    src: "/images/rotary/charter-night-2024.jpg",
    alt: "A formally dressed group in black tie stands in a portrait-lined hall holding orange, purple, yellow and red rolled charter scrolls while seated guests watch",
    caption: "Charter presentation at the club hall",
  },
  {
    src: "/images/rotary/alex-tudor-28-may-2026.jpg",
    alt: "Alex Tudor in a black tuxedo speaking to seated black-tie dinner guests in Kimbolton Castle's ornate hall with gilt trim and period portraits",
    caption: "Alex Tudor at the 2026 Charter Night dinner, Kimbolton Castle",
  },
  {
    src: "/images/rotary/fayre-volunteers.jpg",
    alt: "Five smiling volunteers in yellow hi-vis vests stand on a grassy park site marked with pink course tape; one vest reads Rotary Club of Kimbolton Castle",
    caption: "KCRC volunteers at a community event",
  },
];

/**
 * Homepage per the W5 brief §8: photography-led hero, editorial intro,
 * four-area bento, verified impact (NumberFlow, £30k+ 2026 only), featured
 * projects, Country Fayre feature, Rotary Beyond Kimbolton (Animated Beam),
 * upcoming events, club-life Embla carousel and membership invitation.
 * All motion is gated on prefers-reduced-motion by the creative components.
 */
export default async function HomePage() {
  await connection();
  const [settings, news, projects, events] = await Promise.all([
    getSiteSettings(),
    getPublishedNews(),
    getPublishedProjects(),
    getPublicEvents(),
  ]);
  const featured = projects.filter((p) => p.featured).slice(0, 3);
  const upcoming = events.filter((e) => !e.cancelled && e.startsAt >= todayIso());
  // Local-first (matches /news): static club stories lead, CMS versions win
  // when they share a slug — so verified club content is never displaced by
  // newer CMS-only items (W5H visual review finding).
  const cmsBySlug = new Map(news.map((n) => [n.slug, n]));
  const clubNews = [
    ...NEWS.filter((n) => n.source === "club").map((n) => cmsBySlug.get(n.slug) ?? n),
    ...news.filter((n) => n.source === "club" && !cmsBySlug.has(n.slug)),
  ].slice(0, 2);

  return (
    <>
      {/* 1. Photography-led hero */}
      <HeroParallax
        src={settings.heroImage.src}
        alt={settings.heroImage.alt}
        className="min-h-[var(--hero-min-height)] bg-deep-navy text-ivory"
      >
        <div className="mx-auto max-w-6xl bg-gradient-to-t from-deep-navy/90 via-deep-navy/70 to-deep-navy/30 px-4 py-20 sm:py-28">
          <h1 className="font-heading text-hero font-bold">
            {settings.tagline}
          </h1>
          <p className="mt-4 max-w-prose text-lg text-ivory/90">
            Kimbolton Castle Rotary Club is a community of neighbours serving
            Kimbolton and beyond — local projects, young people, the
            environment and international aid, all funded by our work and the
            annual Country Fayre.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/about/meetings">Come and meet us</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="border-ivory/40 bg-transparent text-ivory hover:bg-ivory/10 hover:text-ivory"
            >
              <Link href="/our-work">Discover our work</Link>
            </Button>
          </div>
          <p className="mt-4 text-xs text-ivory/70">
            {settings.heroImage.caption}. {settings.heroImage.credit}.
          </p>
        </div>
      </HeroParallax>

      {/* 2. Editorial intro */}
      <section
        aria-labelledby="intro-heading"
        className="mx-auto max-w-6xl px-4 py-12"
      >
        <h2
          id="intro-heading"
          className="font-heading text-section font-bold text-deep-navy"
        >
          A Rotary club that stays close to home
        </h2>
        <p className="mt-3 max-w-prose text-charcoal">
          We meet in Kimbolton, work in Kimbolton, and reach outward from
          here: from the River Kym to RYLA, from End Plastic Soup to Zambia.
          Our charitable trust runs the Country Fayre, and every pound of net
          proceeds stays close to the causes that need it.
        </p>
      </section>

      {/* 3. Four areas of work — photographic bento */}
      <section
        aria-labelledby="areas-heading"
        className="mx-auto max-w-6xl px-4 pb-12"
      >
        <h2
          id="areas-heading"
          className="font-heading text-section font-bold text-deep-navy"
        >
          Our work in four areas
        </h2>
        <BentoGrid className="mt-6">
          {AREAS_OF_WORK.map((area) => {
            const image = AREA_IMAGE[area.slug]!;
            return (
              <PhotoTile
                key={area.slug}
                href={`/our-work/${area.slug}`}
                src={image.src}
                alt={image.alt}
                title={area.title}
                where={
                  area.slug === "international"
                    ? "Zambia · disaster relief worldwide"
                    : "Kimbolton and neighbours"
                }
                why={area.blurb}
                what={`Explore ${area.title.toLowerCase()} work →`}
                caption={image.caption}
                credit="KCRC archive"
              />
            );
          })}
        </BentoGrid>
      </section>

      {/* 4. Charitable impact — verified, dated figure only */}
      <section
        aria-labelledby="impact-heading"
        className="border-y border-border bg-card"
      >
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2
            id="impact-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Charitable impact
          </h2>
          <p className="mt-6 font-heading text-page-title font-bold text-brand-navy">
            <NumberFlow
              value={settings.impact.value}
              prefix={settings.impact.prefix}
              suffix={settings.impact.suffix}
            />{" "}
            <span className="text-2xl font-semibold text-charcoal">
              in {settings.impact.year}
            </span>
          </p>
          <p className="mt-3 max-w-prose text-charcoal">
            {settings.impact.label.charAt(0).toUpperCase() +
              settings.impact.label.slice(1)}{" "}
            ({settings.impact.source}). Verified, dated figures for club and
            trust projects are published as trustees approve them — we
            don&apos;t publish numbers we can&apos;t stand behind.
          </p>
          <p className="mt-4">
            <Link
              href="/our-work/impact"
              className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              See our impact →
            </Link>
          </p>
        </div>
      </section>

      {/* 5. Featured projects */}
      <section
        aria-labelledby="featured-heading"
        className="mx-auto max-w-6xl px-4 py-12"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id="featured-heading"
            className="font-heading text-section font-bold text-deep-navy"
          >
            Featured projects
          </h2>
          <Link
            href="/our-work"
            className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
          >
            All our work →
          </Link>
        </div>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </div>
      </section>

      {/* 6. Country Fayre feature */}
      <section
        aria-labelledby="fayre-heading"
        className="border-y border-border bg-accent/15"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 lg:grid-cols-2 lg:items-center">
          <div>
            <h2
              id="fayre-heading"
              className="font-heading text-section font-bold text-deep-navy"
            >
              The Country Fayre
            </h2>
            <p className="mt-3 max-w-prose text-charcoal">
              Eastern England&apos;s biggest classic car meeting and country
              fayre, held in the grounds of Kimbolton Castle and organised by
              our charitable trust with Bedford Castle Rotary Club. Tickets
              and full visitor information live on the official Fayre site.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild>
                <Link href="/country-fayre">About the Fayre</Link>
              </Button>
              <Button asChild variant="outline">
                <a
                  href={EXTERNAL_LINKS.countryFayre}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Official Fayre site ↗
                </a>
              </Button>
            </div>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rotary/country-fayre-classic-cars.jpg"
              alt="A smiling man in a bowler hat, waistcoat and cravat poses beside a maroon 1920s Rolls-Royce with chrome grille at an outdoor classic car show"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* 7. Rotary Beyond Kimbolton — animated beam connector */}
      <section
        aria-labelledby="beyond-heading"
        className="mx-auto max-w-6xl px-4 py-12"
      >
        <h2
          id="beyond-heading"
          className="font-heading text-section font-bold text-deep-navy"
        >
          Rotary beyond Kimbolton
        </h2>
        <p className="mt-3 max-w-prose text-charcoal">
          Our club is one of around 70 in Rotary in the East Midlands,
          District 1070 — part of Rotary Great Britain &amp; Ireland and
          Rotary International. Local work, national network, global reach.
        </p>
        <AnimatedBeam className="mt-6 h-4 w-full" />
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <li>
            <a
              href={EXTERNAL_LINKS.district1070}
              rel="noopener noreferrer"
              target="_blank"
              className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              District 1070 ↗
            </a>
          </li>
          <li>
            <a
              href={EXTERNAL_LINKS.rotaryGbI}
              rel="noopener noreferrer"
              target="_blank"
              className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              Rotary GB&amp;I ↗
            </a>
          </li>
          <li>
            <a
              href={EXTERNAL_LINKS.rotaryInternational}
              rel="noopener noreferrer"
              target="_blank"
              className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              Rotary International ↗
            </a>
          </li>
        </ul>
      </section>

      {/* 8. Upcoming events + latest club news */}
      <section
        aria-labelledby="events-heading"
        className="border-t border-border bg-card"
      >
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="events-heading"
              className="font-heading text-section font-bold text-deep-navy"
            >
              What&apos;s on
            </h2>
            <Link
              href="/news-and-events"
              className="text-sm font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              News &amp; Events →
            </Link>
          </div>
          {upcoming.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {upcoming.slice(0, 3).map((event) => (
                <EventCard key={event.slug} event={event} />
              ))}
            </div>
          ) : (
            <p className="mt-4 text-charcoal">
              No public events listed right now — see the{" "}
              <Link
                href="/whats-on"
                className="font-medium text-brand-blue underline underline-offset-4"
              >
                full calendar
              </Link>{" "}
              for past and future dates.
            </p>
          )}
          {clubNews.length > 0 ? (
            <>
              <h3 className="mt-8 font-heading text-lg font-semibold text-deep-navy">
                Latest club news
              </h3>
              <ul className="mt-3 space-y-2 text-sm">
                {clubNews.map((item) => (
                  <li key={item.slug}>
                    <Link
                      href={`/news/${item.slug}`}
                      className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
                    >
                      {item.title}
                    </Link>{" "}
                    <span className="text-muted-foreground">
                      — {item.summary}
                    </span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      </section>

      {/* 9. Club life — Embla carousel (static grid under reduced motion) */}
      <section
        aria-labelledby="clublife-heading"
        className="mx-auto max-w-6xl px-4 py-12"
      >
        <h2
          id="clublife-heading"
          className="font-heading text-section font-bold text-deep-navy"
        >
          Club life
        </h2>
        <Carousel
          className="mt-6"
          label="Club life photographs"
          slides={CLUB_LIFE_SLIDES.map((slide) => (
            <figure
              key={slide.src}
              className="overflow-hidden rounded-xl border border-border bg-card"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.src}
                alt={slide.alt}
                className="aspect-[16/9] w-full object-cover"
              />
              <figcaption className="p-3 text-xs text-muted-foreground">
                {slide.caption}. Photo: KCRC archive.
              </figcaption>
            </figure>
          ))}
        />
      </section>

      {/* 10. Membership invitation */}
      <section
        aria-labelledby="join-heading"
        className="border-t border-border bg-deep-navy text-ivory"
      >
        <div className="mx-auto max-w-6xl px-4 py-12">
          <h2
            id="join-heading"
            className="font-heading text-section font-bold"
          >
            Members and volunteers
          </h2>
          <p className="mt-3 max-w-prose text-ivory/90">
            Rotarians plant crocus bulbs, dig ponds, run quizzes and welcome
            strangers. You don&apos;t need a suit or a schedule — bring a
            couple of hours and a willingness to help. Everyone is welcome at
            our meetings.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/get-involved">Get involved</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-ivory/40 bg-transparent text-ivory hover:bg-ivory/10 hover:text-ivory"
            >
              <Link href="/contact">Contact us</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}