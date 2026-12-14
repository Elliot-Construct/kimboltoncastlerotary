/**
 * C02 spike helper: create the first Payload admin user against the
 * compose Postgres (host port 5434). Run after `docker compose up -d db`
 * with DATABASE_URL set, e.g.:
 *   DATABASE_URL=postgres://postgres:***@localhost:15432/kcr_dev npx tsx scripts/create-admin.ts
 *
 * W5G §14.1: no credential literals in committed code. The admin email
 * comes from ADMIN_EMAIL (default admin@example.com, dev only) and the
 * password is generated ephemeraly unless ADMIN_PASSWORD is provided; it
 * is printed once to the console and never logged elsewhere. In
 * production the script refuses to run unless ADMIN_EMAIL and
 * ADMIN_PASSWORD are both set explicitly — a default test account can
 * never exist in production by accident.
 */
import { randomBytes } from "node:crypto";
import { getPayload } from "payload";
import config from "../src/payload/payload.config";

function generatePassword(): string {
  // 12 random bytes, base64url: never committed, never reused.
  return `Kcr-${randomBytes(12).toString("base64url")}`;
}

async function main(): Promise<void> {
  const isProduction = process.env.NODE_ENV === "production";
  const email = process.env.ADMIN_EMAIL ?? (isProduction ? undefined : "admin@example.com");
  if (!email) {
    throw new Error(
      "ADMIN_EMAIL is required in production — the dev default admin@example.com must not exist there.",
    );
  }
  const provided = process.env.ADMIN_PASSWORD;
  const password = provided ?? generatePassword();
  if (!provided && isProduction) {
    throw new Error(
      "ADMIN_PASSWORD is required in production — an ephemeral password would be unknowable.",
    );
  }

  const payload = await getPayload({ config });

  const existing = await payload.find({ collection: "users", limit: 1 });
  if (existing.docs.length > 0) {
    console.log("Admin user already exists; nothing to do.");
  } else {
    await payload.create({
      collection: "users",
      data: {
        email,
        password,
        name: isProduction ? "Club Admin" : "Spike Admin",
        roles: ["administrator"],
      },
    });
    console.log(`Created admin user ${email}`);
    if (!provided) {
      // Printed once, on purpose: the ephemeral password is not stored
      // anywhere else and must not end up in logs or artefacts.
      console.log(`Ephemeral password (shown once): ${password}`);
    }
  }

  await payload.db.destroy?.();
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error("create-admin failed:", error);
    process.exit(1);
  });