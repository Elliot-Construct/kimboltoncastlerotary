import { NextResponse } from "next/server";

/**
 * Dev-only cleanup of automated-test records (W6 brief §10.4).
 *
 * E2E suites create news/projects/events/docs and bootstrap contributor and
 * publisher accounts; failed or interrupted runs used to leave them behind,
 * and they undermined the review environment. This endpoint removes records
 * matching the established test patterns. It is a no-op in production and
 * never touches legitimate editorial records (admin accounts, seeded or
 * CMS-authored content).
 */

const TEST_TITLE_PATTERNS: RegExp[] = [
  /^E2E\b/i,
  /^Publisher publish\b/i,
  /^Contributor downgrade\b/i,
  /^W5E\b/i,
  /^W5H\b/i,
  /^VISIBILITY probe\b/i,
  /^REST probe\b/i,
];

const TEST_SLUG_PATTERNS: RegExp[] = [
  /^e2e-/,
  /^publisher-publish-/,
  /^contributor-downgrade-/,
  /^w5e-/,
  /^w5h-/,
  /^visibility-probe-/,
  /^rest-probe-/,
];

const TEST_EMAIL_PATTERNS: RegExp[] = [
  /^(contributor|publisher|contrib-probe|e2e)/i,
];

function matches(doc: { title?: unknown; slug?: unknown }, patterns: RegExp[]): boolean {
  const title = typeof doc.title === "string" ? doc.title : "";
  const slug = typeof doc.slug === "string" ? doc.slug : "";
  return patterns.some((p) => p.test(title) || p.test(slug));
}

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "not-found" }, { status: 404 });
  }

  const { getPayload } = await import("payload");
  const { default: config } = await import("@/payload/payload.config");
  const payload = await getPayload({ config });

  const removed: Record<string, number> = {};

  for (const collection of ["news", "projects", "events"] as const) {
    const { docs } = await payload.find({
      collection,
      limit: 500,
      pagination: false,
      depth: 0,
    });
    const testDocs = docs.filter((doc) =>
      matches(doc as { title?: unknown; slug?: unknown }, [
        ...TEST_TITLE_PATTERNS,
        ...TEST_SLUG_PATTERNS,
      ]),
    );
    for (const doc of testDocs) {
      await payload.delete({ collection, id: doc.id });
    }
    removed[collection] = testDocs.length;
  }

  // Test accounts bootstrapped by e2e runs (admin@example.com is kept).
  const { docs: users } = await payload.find({
    collection: "users",
    limit: 500,
    pagination: false,
    depth: 0,
  });
  let removedUsers = 0;
  for (const user of users) {
    const email = typeof user.email === "string" ? user.email : "";
    if (TEST_EMAIL_PATTERNS.some((p) => p.test(email))) {
      await payload.delete({ collection: "users", id: user.id });
      removedUsers += 1;
    }
  }
  removed.users = removedUsers;

  return NextResponse.json({ ok: true, removed });
}