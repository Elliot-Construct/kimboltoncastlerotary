import { getPublishedNews } from "../src/lib/content/access";

async function main() {
  const { getPayload } = await import("payload");
  const { default: config } = await import("../src/payload/payload.config");
  const payload = await getPayload({ config });

  // 1. Create a draft — must NOT appear in public queries.
  const draft = await payload.create({
    collection: "news",
    draft: true,
    data: {
      title: "W5E Cache Cycle",
      slug: "w5e-cache-cycle",
      summary: "Cache consistency check.",
      status: "draft",
      publishedDate: new Date().toISOString(),
    },
  });
  let list = await getPublishedNews({ limit: 200 });
  console.log("draft hidden:", !list.some((n) => n.slug === "w5e-cache-cycle"));

  // 2. Publish — must appear.
  await payload.update({
    collection: "news",
    id: draft.id,
    draft: false,
    data: { status: "published" },
  });
  list = await getPublishedNews({ limit: 200 });
  console.log("published visible:", list.some((n) => n.slug === "w5e-cache-cycle"));

  // 3. Unpublish — must disappear.
  await payload.update({
    collection: "news",
    id: draft.id,
    draft: false,
    data: { status: "draft" },
  });
  list = await getPublishedNews({ limit: 200 });
  console.log("unpublished hidden:", !list.some((n) => n.slug === "w5e-cache-cycle"));

  // 4. Delete.
  await payload.delete({ collection: "news", id: draft.id });
  await payload.db.destroy?.();
  console.log("cycle ok");
}

main().then(() => process.exit(0)).catch((e) => {
  console.error("FAILED:", e);
  process.exit(1);
});