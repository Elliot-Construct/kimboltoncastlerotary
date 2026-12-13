import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import { Enquiries } from "./collections/Enquiries";
import { Events } from "./collections/Events";
import { Impact } from "./collections/Impact";
import { ImportedItems } from "./collections/ImportedItems";
import { Media } from "./collections/Media";
import { News } from "./collections/News";
import { Opportunities } from "./collections/Opportunities";
import { People } from "./collections/People";
import { Projects } from "./collections/Projects";
import { Reports } from "./collections/Reports";
import { Sources } from "./collections/Sources";
import { Spikes } from "./collections/Spikes";
import { Users } from "./collections/Users";

const dirname = path.dirname(fileURLToPath(import.meta.url));

const DEV_DATABASE_URL = "postgres://postgres:***@10.250.0.3:5432/kcr_dev";
const DEV_SECRET = "dev-only-payload-secret";

/**
 * Production config guards (W3 security #1/#12): a missing PAYLOAD_SECRET
 * or DATABASE_URL must fail loudly at boot instead of silently signing
 * JWTs with the repo-public dev secret or connecting to a dev database.
 */
export function resolveSecret(isProduction: boolean): string {
  const secret = process.env.PAYLOAD_SECRET;
  if (isProduction && !secret) {
    throw new Error(
      "PAYLOAD_SECRET is required in production (admin/refresh JWTs would be signed with a repo-public dev secret).",
    );
  }
  return secret ?? DEV_SECRET;
}

export function resolveDatabaseUrl(isProduction: boolean): string {
  const url = process.env.DATABASE_URL;
  if (isProduction && !url) {
    throw new Error(
      "DATABASE_URL is required in production (the dev fallback would point at localhost).",
    );
  }
  return url ?? DEV_DATABASE_URL;
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [
    Users,
    Spikes,
    Media,
    News,
    Projects,
    Events,
    People,
    Impact,
    Reports,
    Opportunities,
    Sources,
    ImportedItems,
    Enquiries,
  ],
  db: postgresAdapter({
    pool: {
      connectionString: resolveDatabaseUrl(process.env.NODE_ENV === "production"),
    },
    // Forward-only migrations in production; push is dev/compose convenience.
    migrationDir: path.resolve(dirname, "../migrations"),
    push: process.env.PAYLOAD_DB_PUSH === "true",
  }),
  secret: resolveSecret(process.env.NODE_ENV === "production"),
  serverURL: process.env.PAYLOAD_SERVERURL ?? "http://localhost:3000",
});