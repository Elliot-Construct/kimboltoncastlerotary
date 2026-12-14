/**
 * W2-content seed runner: upserts the migrated Fayre seed records into
 * the compose Postgres via the Payload Local API, idempotently by slug.
 *
 * Run against the W2-content compose stack (project kcrc-content, host
 * pg port 5435):
 *   docker compose -p kcrc-content -f docker-compose.yml -f docker-compose.w2.yml up -d db
 *   DATABASE_URL=postgres://postgres:***@localhost:5435/kcr_dev npm run seed
 *
 * Re-running updates existing records in place; it never duplicates.
 */
import { randomBytes } from "node:crypto";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig, getPayload } from "payload";
import { SeedPages } from "../content/seed/index";
import type { SeedPageRecord } from "../content/seed/index";
import { seedPages } from "../content/seed/records";

const COLLECTION = SeedPages.slug;

/** W5G §14.1: no committed dev credential fallback — DATABASE_URL is required. */
function requireDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is required (the committed dev fallback was removed in W5G §14.1).",
    );
  }
  return url;
}

/**
 * The app's generated payload-types.ts only knows the collections in
 * src/payload (W2-cms owns those). This script runs its own config, so
 * it narrows the Local API to exactly the calls it makes here.
 */
interface SeedLocalApi {
  find(options: {
    collection: string;
    where: { slug: { equals: string } };
    limit: number;
  }): Promise<{ docs: { id: number }[] }>;
  create(options: { collection: string; data: SeedPageRecord }): Promise<unknown>;
  update(options: {
    collection: string;
    id: number;
    data: SeedPageRecord;
  }): Promise<unknown>;
  count(options: { collection: string }): Promise<{ totalDocs: number }>;
  db: { destroy?: () => Promise<void> };
}

async function main(): Promise<void> {
  const payload = (await getPayload({
    config: buildConfig({
      collections: [SeedPages],
      db: postgresAdapter({
        pool: {
          connectionString: requireDatabaseUrl(),
        },
        push: true,
      }),
      secret: process.env.PAYLOAD_SECRET ?? `seed-ephemeral-${randomBytes(16).toString("hex")}`,
      serverURL: process.env.PAYLOAD_SERVERURL ?? "http://localhost:3000",
    }),
  })) as unknown as SeedLocalApi;

  let created = 0;
  let updated = 0;

  for (const record of seedPages) {
    const existing = await payload.find({
      collection: COLLECTION,
      where: { slug: { equals: record.slug } },
      limit: 1,
    });

    if (existing.docs.length > 0) {
      await payload.update({
        collection: COLLECTION,
        id: existing.docs[0].id,
        data: record,
      });
      updated += 1;
    } else {
      await payload.create({ collection: COLLECTION, data: record });
      created += 1;
    }
  }

  const total = await payload.count({ collection: COLLECTION });
  console.log(
    `seed: ${created} created, ${updated} updated, ${total.totalDocs} records in '${COLLECTION}'`,
  );

  await payload.db.destroy?.();
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error("seed failed:", error);
    process.exit(1);
  });