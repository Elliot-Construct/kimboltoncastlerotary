import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { EventCard, NewsCard, ProjectCard } from "@/components/sections/cards";
import { PhotoTile } from "@/components/sections/photo-tile";
import { ConditionalSection } from "@/components/sections/conditional-section";
import { BentoGrid } from "@/components/creative/bento-grid";
import { HeroParallax } from "@/components/creative/hero-parallax";
import { NumberFlow } from "@/components/creative/number-flow";
import { RotaryNetwork } from "@/components/creative/rotary-network";
import { Carousel } from "@/components/creative/carousel";
import { AREAS_OF_WORK, EXTERNAL_LINKS } from "@/lib/content/site";
import {
  getPublishedNews,
  getPublishedProjects,
  getCalendarEvents,
  getSiteSettings,
} from "@/lib/content/access";
import { NEWS, PROJECTS } from "@/lib/content/data";
import { formatDate, todayIso } from "@/lib/format";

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

/**
 * Explicit bento grid areas per W6 brief §6.1: community is the large
 * feature (left half across two rows), youth the wide top-right feature,
 * environment and international the two supporting cards below it.
 */
const AREA_GRID: Record<string, string> = {
  community: "community",
  youth: "youth",
  environment: "environment",
  international: "international",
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
 * Homepage per W6C art direction (brief §5, §6, §11, §14, §16):
 * full-region hero overlay architecture with an editorial headline and
 * gold-accented CTAs, explicit-area bento, asymmetric verified impact,
 * Country Fayre feature, the Rotary Beyond Kimbolton network graphic,
 * events/news, club life and a membership invitation. Empty sections are
 * handled with ConditionalSection; all motion honours prefers-reduced-motion.
 */
export default async function HomePage() {
  await connection();
  const [settings, news, projects, events] = await Promise.all([
    getSiteSettings(),
    getPublishedNews(),
    getPublishedProjects(),
    getCalendarEvents(),
  ]);
  const projectBySlug = new Map(PROJECTS.map((p) => [p.slug, p]));
  for (const project of projects) projectBySlug.set(project.slug, project);
  const featured = [...projectBySlug.values()].filter((p) => p.featured).slice(0, 3);
  const upcoming = events.filter((e) => !e.cancelled && e.startsAt >= todayIso());
  // Local-first (matches /news): static club stories lead, CMS versions win
  // when they share a slug — so verified club content is never displaced by
  // newer CMS-only items (W5H visual review finding).
  const cmsBySlug = new Map(news.map((n) => [n.slug, n]));
  const clubNews = [
    ...NEWS.filter((n) => n.source === "club").map((n) => cmsBySlug.get(n.slug) ?? n),
    ...news.filter((n) => n.source === "club" && !NEWS.some((item) => item.slug === n.slug)),
  ].slice(0, 2);

  return (
    <>
      {/* 1. Hero — full-region overlay architecture (§5.1): image layer,
          full-width directional gradient, constrained foreground content. */}
      <HeroParallax
        src={settings.heroImage.src}
        alt={settings.heroImage.alt}
        imageClassName="kcrc-hero-enter-image"
        className="kcrc-home-hero bg-[#0d2449] text-ivory"
        overlay={<div className="kcrc-hero-overlay absolute inset-0" />}
      >
        <div className="kcrc-hero-content kcrc-container flex flex-col justify-end pb-9 pt-24 sm:pb-12">
          <div className="max-w-3xl">
            <p
              className="kcrc-hero-enter-text text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold sm:text-sm"
              style={{ animationDelay: "80ms" }}
            >
              Service above self
            </p>
            {/* Intentional line breaks and controlled width (§5.2); the two
                lines are SITE_TAGLINE split for composition. */}
            <h1
              className="kcrc-hero-enter-text mt-3 font-editorial text-hero font-bold"
              style={{ animationDelay: "160ms" }}
            >
              Rooted in Kimbolton.
              <br />
              <span className="text-[#ffd77c]">Reaching beyond.</span>
            </h1>
            <p
              className="kcrc-hero-enter-text mt-4 max-w-xl text-body text-ivory/95"
              style={{ animationDelay: "240ms" }}
            >
              Local people, working together to make a difference in our
              community and beyond.
            </p>
            <div
              className="kcrc-hero-enter-text mt-8 flex flex-wrap gap-3"
              style={{ animationDelay: "320ms" }}
            >
              <Button
                asChild
                size="lg"
                className="bg-brand-gold text-deep-navy hover:bg-[#e79c14] hover:text-deep-navy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              >
                <Link href="/about/meetings">Come and meet us <ArrowRight aria-hidden="true" /></Link>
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
            <p
              className="kcrc-hero-enter-text mt-5 text-xs text-ivory/80"
              style={{ animationDelay: "400ms" }}
            >
              {settings.heroImage.caption}. {settings.heroImage.credit}.
            </p>
          </div>
        </div>
      </HeroParallax>

      {upcoming[0] ? (
        <aside aria-label="Next club event" className="kcrc-container mt-5">
          <Link href={`/whats-on/${upcoming[0].slug}`} className="kcrc-interactive-card group flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-brand-royal"><CalendarDays aria-hidden="true" size={23} /></span>
            <div className="min-w-0 flex-1">
              <p className="text-meta font-semibold text-brand-royal">Next event · {formatDate(upcoming[0].startsAt)}</p>
              <p className="font-semibold text-deep-navy">{upcoming[0].title}</p>
            </div>
            <span className="flex max-w-xs items-center gap-2 text-sm text-charcoal sm:ml-auto"><MapPin className="size-4 shrink-0" aria-hidden="true" />{upcoming[0].venue}</span>
            <ArrowRight className="ml-auto size-5 shrink-0 text-brand-blue motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </aside>
      ) : null}

      {/* 2. Editorial introduction — asymmetric two-column composition. */}
      <section
        aria-labelledby="intro-heading"
        className="mx-auto max-w-6xl px-4 py-12 sm:py-16"
      >
        <div className="grid gap-8 lg:grid-cols-[3fr_2fr] lg:gap-12">
          <div>
            <h2
              id="intro-heading"
              className="kcrc-section-accent font-editorial text-section font-bold text-deep-navy"
            >
              A Rotary club that stays close to home
            </h2>
            <p className="mt-3 max-w-prose text-charcoal">
              We meet in Kimbolton, work in Kimbolton, and reach outward from
              here: from the River Kym to RYLA, from End Plastic Soup to
              Zambia. Our charitable trust runs the Country Fayre, and every
              pound of net proceeds stays close to the causes that need it.
            </p>
          </div>
          <aside
            aria-label="How the club works"
            className="self-start rounded-2xl border border-border/70 bg-card p-6 shadow-sm"
          >
            <h3 className="font-heading text-card-title font-semibold text-deep-navy">
              How we work
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-charcoal">
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold" />
                Thursday-evening meetings at two village venues — visitors
                welcome, no cost or obligation.
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold" />
                Projects run by members and volunteers, from pond
                restoration to youth awards.
              </li>
              <li className="flex gap-2">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-gold" />
                The Charitable Trust funds local causes from Country Fayre
                proceeds.
              </li>
            </ul>
          </aside>
        </div>
      </section>

      {/* 3. Four areas of work — explicit-area bento (§6.1). */}
      <section
        aria-labelledby="areas-heading"
        className="kcrc-home-reveal mx-auto max-w-6xl px-4 pb-12 sm:pb-16"
      >
        <h2
          id="areas-heading"
          className="kcrc-section-accent font-editorial text-section font-bold text-deep-navy"
        >
          Our work in four areas
        </h2>
        <BentoGrid layout="areas" className="mt-6">
          {AREAS_OF_WORK.map((area) => {
            const image = AREA_IMAGE[area.slug]!;
            const feature = area.slug === "community";
            return (
              <PhotoTile
                key={area.slug}
                href={`/our-work/${area.slug}`}
                gridArea={AREA_GRID[area.slug]}
                src={image.src}
                alt={image.alt}
                title={area.title}
                where={
                  area.slug === "international"
                    ? "Zambia · worldwide"
                    : "Kimbolton and neighbours"
                }
                why={area.blurb}
                what={`Explore ${area.title.toLowerCase()} work →`}
                caption={image.caption}
                credit="KCRC archive"
                imageAspect={feature ? "fill" : "aspect-[16/9]"}
                sizes={
                  feature
                    ? "(max-width: 1024px) 100vw, 50vw"
                    : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                }
              />
            );
          })}
        </BentoGrid>
      </section>

      {/* 4. Charitable impact — asymmetric editorial treatment of the
          verified, dated figure (NumberFlow). */}
      <section
        aria-labelledby="impact-heading"
        className="kcrc-container"
      >
        <div className="kcrc-impact-panel grid gap-8 px-6 py-10 text-ivory sm:px-10 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <h2
              id="impact-heading"
              className="kcrc-section-accent font-editorial text-section font-bold text-ivory"
            >
              Charitable impact
            </h2>
            <p className="mt-5 font-heading font-bold leading-none tracking-tight text-[#ffd77c] [font-size:clamp(3.75rem,8vw,6.5rem)]">
              <NumberFlow
                value={settings.impact.value}
                prefix={settings.impact.prefix}
                suffix={settings.impact.suffix}
              />{" "}
              <span className="text-xl font-semibold text-ivory/85">
                in {settings.impact.year}
              </span>
            </p>
          </div>
          <div>
            <p className="max-w-prose text-ivory/95">
              {settings.impact.label.charAt(0).toUpperCase() +
                settings.impact.label.slice(1)}{" "}
              ({settings.impact.source}). Verified, dated figures for club
              and trust projects are published as trustees approve them — we
              don&apos;t publish numbers we can&apos;t stand behind.
            </p>
            <p className="mt-4">
              <Link
                href="/our-work/impact"
                className="font-semibold text-[#ffd77c] underline underline-offset-4 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-gold"
              >
                See our impact →
              </Link>
            </p>
          </div>
        </div>
      </section>

      {/* 5. Featured projects — hidden with a curated fallback when empty
          (§14), never a heading over an empty area. */}
      <ConditionalSection
        show={featured.length > 0}
        fallback={
          <section
            aria-labelledby="featured-heading"
            className="mx-auto max-w-6xl px-4 py-12"
          >
            <h2
              id="featured-heading"
              className="kcrc-section-accent font-editorial text-section font-bold text-deep-navy"
            >
              Featured projects
            </h2>
            <p className="mt-3 max-w-prose text-charcoal">
              Project stories are being prepared for publication. Meanwhile,
              browse everything the club and trust are working on:{" "}
              <Link
                href="/our-work"
                className="font-medium text-brand-blue underline underline-offset-4 hover:text-brand-navy"
              >
                our work in full →
              </Link>
            </p>
          </section>
        }
      >
        <section
          aria-labelledby="featured-heading"
          className="mx-auto max-w-6xl px-4 py-12"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="featured-heading"
              className="kcrc-section-accent font-editorial text-section font-bold text-deep-navy"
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
      </ConditionalSection>

      {/* 6. Country Fayre feature — editorial two-column with the trust's
          flagship event photograph. */}
      <section
        aria-labelledby="fayre-heading"
        className="kcrc-container"
      >
        <div className="kcrc-fayre-panel grid gap-8 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-navy">
              Our charitable trust&apos;s flagship event
            </p>
            <h2
              id="fayre-heading"
              className="mt-2 font-editorial text-section font-bold text-deep-navy"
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
          <figure className="kcrc-image relative aspect-[4/3] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rotary/country-fayre-classic-cars.jpg"
              alt="A smiling man in a bowler hat, waistcoat and cravat poses beside a maroon 1920s Rolls-Royce with chrome grille at an outdoor classic car show"
              className="h-full w-full object-cover"
              loading="lazy"
            />
            <figcaption className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-deep-navy/90 to-transparent p-3 text-xs text-ivory">
              A classic at the Fayre beneath Kimbolton Castle. Photo: KCRC
              archive.
            </figcaption>
          </figure>
        </div>
      </section>

      {/* 7. Rotary Beyond Kimbolton — comprehensible network graphic (§11):
          nodes, labels and connectors are static; only a slow beam moves. */}
      <section
        aria-labelledby="beyond-heading"
        className="mx-auto max-w-6xl px-4 py-12 sm:py-16"
      >
        <h2
          id="beyond-heading"
          className="kcrc-section-accent font-editorial text-section font-bold text-deep-navy"
        >
          Rotary beyond Kimbolton
        </h2>
        <p className="mt-3 max-w-prose text-charcoal">
          Our club is one of around 70 in Rotary in the East Midlands,
          District 1070 — part of Rotary Great Britain &amp; Ireland and
          Rotary International. Local work, national network, global reach.
        </p>
        <RotaryNetwork className="mt-8" />
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm">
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
        className="kcrc-home-news border-t border-border"
      >
        <div className="mx-auto max-w-6xl px-4 py-12">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2
              id="events-heading"
              className="kcrc-section-accent font-editorial text-section font-bold text-deep-navy"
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
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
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
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {clubNews.map((item) => <NewsCard key={item.slug} item={item} />)}
              </div>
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
          className="kcrc-section-accent font-editorial text-section font-bold text-deep-navy"
        >
          Club life
        </h2>
        <p className="mt-3 max-w-prose text-charcoal">
          Quizzes, Burns Night, charter dinners and Fayre shifts — the
          seasons of the club, photographed by its members.
        </p>
        <Carousel
          className="mt-6"
          label="Club life photographs"
          slides={CLUB_LIFE_SLIDES.map((slide) => (
            <figure
              key={slide.src}
              className="overflow-hidden rounded-2xl border border-border/70 bg-card shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.src}
                alt={slide.alt}
                className="aspect-[16/9] w-full object-cover"
                loading="lazy"
              />
              <figcaption className="p-3 text-xs text-muted-foreground">
                {slide.caption}. Photo: KCRC archive.
              </figcaption>
            </figure>
          ))}
        />
      </section>

      {/* 10. Membership invitation — navy band with a club photograph. */}
      <section
        aria-labelledby="join-heading"
        className="border-t border-border bg-deep-navy text-ivory"
      >
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:py-16 lg:grid-cols-2 lg:items-center lg:gap-12">
          <div>
            <h2
              id="join-heading"
              className="kcrc-section-accent font-editorial text-section font-bold"
            >
              Members and volunteers
            </h2>
            <p className="mt-3 max-w-prose text-ivory/90">
              Rotarians plant crocus bulbs, dig ponds, run quizzes and
              welcome strangers. You don&apos;t need a suit or a schedule —
              bring a couple of hours and a willingness to help. Everyone is
              welcome at our meetings.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild className="bg-brand-gold text-deep-navy hover:bg-[#ffd77c]">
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
          <figure className="kcrc-image overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/rotary/sam-and-joy-18-sept-2025.jpg"
              alt="Two club members, a man in a grey tweed blazer and a woman in a black sweater, smiling together in front of a village pub bar"
              className="aspect-[4/3] w-full object-cover object-top"
            />
            <figcaption className="bg-deep-navy p-3 text-xs text-ivory/70">
              Club members Sam and Joy at a gathering in September 2025.
              Photo: KCRC archive.
            </figcaption>
          </figure>
        </div>
      </section>
    </>
  );
}