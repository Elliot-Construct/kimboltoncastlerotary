/**
 * C02 spike helper: create the first Payload admin user against the
 * compose Postgres (host port 5434). Run after `docker compose up -d db`
 * with DATABASE_URL set, e.g.:
 *   DATABASE_URL=postgres://postgres:postgres@localhost:15432/kcr_dev npx tsx scripts/create-admin.ts
 */
import { getPayload } from "payload";
import config from "../src/payload/payload.config";

async function main(): Promise<void> {
  const payload = await getPayload({ config });

  const existing = await payload.find({ collection: "users", limit: 1 });
  if (existing.docs.length > 0) {
    console.log("Admin user already exists; nothing to do.");
  } else {
    await payload.create({
      collection: "users",
      data: {
        email: "admin@example.com",
        password: "***",
        name: "Spike Admin",
        roles: ["administrator"],
      },
    });
    console.log("Created admin user admin@example.com");
  }

  await payload.db.destroy?.();
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error("create-admin failed:", error);
    process.exit(1);
  });