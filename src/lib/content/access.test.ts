import { afterEach, describe, expect, it } from "vitest";
import {
  getNewsBySlug,
  getImportedNews,
  getCalendarEvents,
  getPeople,
  getPublishedNews,
  getPublishedProjects,
  getProjectBySlug,
  getPublicEvents,
  getSiteSettings,
  lexicalToParagraphs,
  publicImage,
  restorePayloadFactory,
  setPayloadFactoryForTests,
  type ContentDoc,
  type ContentPayloadLike,
} from "./access";

/** Fake Local API recording the options it was called with. */
function fakePayload(docs: ContentDoc[] = [], global?: ContentDoc) {
  const calls: { collection?: string; options: Record<string, unknown> }[] = [];
  const payload: ContentPayloadLike = {
    find: async (options) => {
      calls.push({ collection: options.collection, options: options as Record<string, unknown> });
      return { docs };
    },
    findGlobal: async () => global ?? {},
  };
  return { payload, calls };
}

afterEach(() => {
  restorePayloadFactory();
});

describe("getPublishedNews (§12)", () => {
  it("queries published-only, newest first, at depth 0", async () => {
    const { payload, calls } = fakePayload([
      { id: 1, slug: "a", title: "A", summary: "s", publishedDate: "2026-01-02" },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const news = await getPublishedNews();
    expect(news).toHaveLength(1);
    expect(news[0]!.slug).toBe("a");
    expect(news[0]!.source).toBe("club");
    expect(news[0]!.url).toBe("/news/a");
    const call = calls[0]!;
    expect(call.collection).toBe("news");
    expect(call.options.where).toEqual({ status: { equals: "published" } });
    expect(call.options.sort).toBe("-publishedDate");
    expect(call.options.depth).toBe(0);
  });

  it("degrades to [] when the CMS is unreachable", async () => {
    setPayloadFactoryForTests(async () => {
      throw new Error("db down");
    });
    expect(await getPublishedNews()).toEqual([]);
  });

  it("degrades to [] when the query itself fails", async () => {
    setPayloadFactoryForTests(async () => ({
      find: async () => {
        throw new Error("query failed");
      },
      findGlobal: async () => ({}),
    }));
    expect(await getPublishedNews()).toEqual([]);
  });

  it("drops docs without slug or title", async () => {
    const { payload } = fakePayload([{ id: 1, summary: "no title" }]);
    setPayloadFactoryForTests(async () => payload);
    expect(await getPublishedNews()).toEqual([]);
  });
});

describe("getNewsBySlug (§12.3, §12.5)", () => {
  it("resolves a published doc at depth 1 and maps its image", async () => {
    const { payload, calls } = fakePayload([
      {
        id: 1,
        slug: "story",
        title: "Story",
        summary: "s",
        publishedDate: "2026-01-01",
        image: { id: 9, url: "/media/img.jpg", alt: "Alt", rightsStatus: "approved" },
      },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const item = await getNewsBySlug("story");
    expect(item?.title).toBe("Story");
    // W6E: CMS media is normalised to the editorial ArticleImage shape.
    expect(item?.image).toEqual({ src: "/media/img.jpg", alt: "Alt" });
    expect(calls[0]!.options.depth).toBe(1);
    expect(calls[0]!.options.where).toEqual({
      and: [
        { slug: { equals: "story" } },
        { status: { equals: "published" } },
      ],
    });
  });

  it("maps lexical rich-text content to body paragraphs (W6E §9.1)", async () => {
    const { payload } = fakePayload([
      {
        id: 1,
        slug: "story",
        title: "Story",
        summary: "s",
        publishedDate: "2026-01-01",
        content: {
          root: {
            type: "root",
            children: [
              { type: "paragraph", children: [{ type: "text", text: "First." }] },
              { type: "paragraph", children: [{ type: "text", text: "Second." }] },
            ],
          },
        },
      },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const item = await getNewsBySlug("story");
    expect(item?.body).toEqual(["First.", "Second."]);
  });

  it("strips restricted media (§12.5)", async () => {
    const { payload } = fakePayload([
      {
        id: 1,
        slug: "story",
        title: "Story",
        summary: "s",
        image: { id: 9, url: "/media/secret.jpg", rightsStatus: "restricted" },
      },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const item = await getNewsBySlug("story");
    expect(item).not.toBeNull();
    expect(item?.image).toBeUndefined();
  });

  it("returns null for an unpublished/missing slug and on failure", async () => {
    const { payload } = fakePayload([]);
    setPayloadFactoryForTests(async () => payload);
    expect(await getNewsBySlug("nope")).toBeNull();
    setPayloadFactoryForTests(async () => {
      throw new Error("db down");
    });
    expect(await getNewsBySlug("anything")).toBeNull();
  });
});

describe("getPublishedProjects / getProjectBySlug (§12.3)", () => {
  it("lists published projects, category filter narrows the where clause", async () => {
    const { payload, calls } = fakePayload([
      { id: 1, slug: "p", title: "P", summary: "s", category: "youth", projectStatus: "active" },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const all = await getPublishedProjects();
    expect(all).toHaveLength(1);
    expect(all[0]!.category).toBe("youth");
    expect(all[0]!.status).toBe("active");
    expect(calls[0]!.options.where).toEqual({ status: { equals: "published" } });

    await getPublishedProjects({ category: "youth" });
    expect(calls[1]!.options.where).toEqual({
      and: [
        { status: { equals: "published" } },
        { category: { equals: "youth" } },
      ],
    });
  });

  it("maps lexical outcomes to body paragraphs and filters restricted media", async () => {
    const { payload } = fakePayload([
      {
        id: 1,
        slug: "p",
        title: "P",
        summary: "s",
        category: "community",
        outcomes: {
          root: {
            children: [
              { children: [{ text: "First paragraph." }] },
              { children: [{ text: "Second paragraph." }] },
            ],
          },
        },
        media: [
          { id: 1, url: "/media/ok.jpg", rightsStatus: "approved" },
          { id: 2, url: "/media/no.jpg", rightsStatus: "restricted" },
        ],
      },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const project = await getProjectBySlug("p");
    expect(project?.body).toEqual(["First paragraph.", "Second paragraph."]);
    expect(project?.media).toEqual([{ url: "/media/ok.jpg" }]);
  });

  it("falls back to summary when outcomes are empty", async () => {
    const { payload } = fakePayload([
      { id: 1, slug: "p", title: "P", summary: "Only summary", category: "community" },
    ]);
    setPayloadFactoryForTests(async () => payload);
    expect((await getProjectBySlug("p"))?.body).toEqual(["Only summary"]);
  });

  it("degrades to [] / null when the CMS is down", async () => {
    setPayloadFactoryForTests(async () => {
      throw new Error("db down");
    });
    expect(await getPublishedProjects()).toEqual([]);
    expect(await getProjectBySlug("p")).toBeNull();
  });
});

describe("getPublicEvents (§12)", () => {
  it("queries published + public events, soonest first, depth 0", async () => {
    const { payload, calls } = fakePayload([
      {
        id: 1,
        slug: "e",
        title: "E",
        summary: "s",
        startDate: "2026-12-20",
        endDate: "2026-12-20",
        venue: "V",
        categories: ["meeting"],
      },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const events = await getPublicEvents();
    expect(events).toHaveLength(1);
    expect(events[0]!.category).toBe("meeting");
    expect(calls[0]!.options.where).toEqual({
      and: [
        { status: { equals: "published" } },
        { visibility: { equals: "public" } },
      ],
    });
    expect(calls[0]!.options.sort).toBe("startDate");
    expect(calls[0]!.options.depth).toBe(0);
  });

  it("degrades to [] when the CMS is down", async () => {
    setPayloadFactoryForTests(async () => {
      throw new Error("db down");
    });
    expect(await getPublicEvents()).toEqual([]);
  });
});

describe("getSiteSettings (§12.6, §6)", () => {
  it("returns club defaults when the global is empty or the CMS is down", async () => {
    const { payload } = fakePayload([], {});
    setPayloadFactoryForTests(async () => payload);
    const defaults = await getSiteSettings();
    expect(defaults.siteName).toBe("Kimbolton Castle Rotary Club");
    expect(defaults.featuredProjectSlugs).toEqual([]);

    setPayloadFactoryForTests(async () => {
      throw new Error("db down");
    });
    expect((await getSiteSettings()).tagline).toBe(defaults.tagline);
  });

  it("merges editor overrides over the defaults", async () => {
    const { payload } = fakePayload([], {
      siteName: "KCRC",
      tagline: "New tagline",
      featuredProjectSlugs: ["river-kym-wildlife-pond"],
      socialLinks: [{ label: "Facebook", url: "https://facebook.com/x" }],
    });
    setPayloadFactoryForTests(async () => payload);
    const settings = await getSiteSettings();
    expect(settings.siteName).toBe("KCRC");
    expect(settings.tagline).toBe("New tagline");
    expect(settings.featuredProjectSlugs).toEqual(["river-kym-wildlife-pond"]);
    expect(settings.socialLinks).toEqual([
      { label: "Facebook", url: "https://facebook.com/x" },
    ]);
  });
});

describe("getPeople (§12)", () => {
  it("queries published people with consent", async () => {
    const { payload, calls } = fakePayload([
      { id: 1, name: "Ann", role: "President", term: "2026–27", biography: "Bio" },
    ]);
    setPayloadFactoryForTests(async () => payload);
    const people = await getPeople();
    expect(people).toEqual([{ name: "Ann", role: "President", term: "2026–27", bio: "Bio" }]);
    expect(calls[0]!.options.where).toEqual({
      and: [
        { status: { equals: "published" } },
        { publicationPermission: { equals: true } },
      ],
    });
  });

  it("degrades to [] when the CMS is down", async () => {
    setPayloadFactoryForTests(async () => {
      throw new Error("db down");
    });
    expect(await getPeople()).toEqual([]);
  });
});

describe("helpers", () => {
  it("publicImage drops restricted and url-less media", () => {
    expect(publicImage({ url: "/a.jpg", rightsStatus: "restricted" })).toBeUndefined();
    expect(publicImage({ rightsStatus: "approved" })).toBeUndefined();
    expect(publicImage(null)).toBeUndefined();
    expect(publicImage({ url: "/a.jpg", alt: "x", rightsStatus: "approved" })).toEqual({
      url: "/a.jpg",
      alt: "x",
    });
  });

  it("lexicalToParagraphs tolerates empty/odd input", () => {
    expect(lexicalToParagraphs(null)).toEqual([]);
    expect(lexicalToParagraphs({})).toEqual([]);
    expect(
      lexicalToParagraphs({ root: { children: [{ children: [{ text: "Hi" }] }] } }),
    ).toEqual(["Hi"]);
  });
});
describe("public imported news", () => {
  it("selects the stable feed ID and public approved news only", async () => {
    const { payload, calls } = fakePayload([{ id: 99, title: "Headline", canonicalUrl: "https://www.rotarygbi.org/news/", publishedAtSource: "2026-12-01" }]);
    setPayloadFactoryForTests(async () => payload);
    const items = await getImportedNews({ id: "rotary-gbi", level: "gbi", attribution: "Configured GB&I attribution" });
    expect(items[0]).toMatchObject({ source: "gbi", sourceLabel: "Configured GB&I attribution" });
    expect(calls[0].options.where).toEqual({ and: [
      { visibility: { equals: "public" } },
      { moderationState: { equals: "approved" } },
      { isEvent: { equals: false } },
      { feedSource: { equals: "rotary-gbi" } },
    ] });
  });
});

describe("public calendar fallback", () => {
  it("uses bundled events when the CMS has no records", async () => {
    const { payload } = fakePayload();
    setPayloadFactoryForTests(async () => payload);
    const events = await getCalendarEvents();
    expect(events.length).toBeGreaterThan(0);
    expect(events.map((event) => event.startsAt)).toEqual(events.map((event) => event.startsAt).sort());
  });
});
