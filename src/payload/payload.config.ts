import path from "node:path";
import { fileURLToPath } from "node:url";
import { randomBytes } from "node:crypto";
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
import { SiteSettings } from "./globals/SiteSettings";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Production config guards (W3 security #1/#12, hardened W5G §14.1): a
 * missing PAYLOAD_SECRET or DATABASE_URL must fail loudly at boot instead
 * of silently signing JWTs with a repo-public secret or connecting to a
 * dev database. No credential literals live in committed code any more:
 * dev fallbacks are ephemeral (a random per-process secret) so nothing
 * secret-shaped is committed, and production refuses to boot without both.
 */
export function resolveSecret(isProduction: boolean): string {
  const secret = process.env.PAYLOAD_SECRET;
  if (isProduction && !secret) {
    throw new Error(
      "PAYLOAD_SECRET is required in production (admin/refresh JWTs would otherwise be signed with an ephemeral per-process secret).",
    );
  }
  if (secret) return secret;
  // Dev fallback: ephemeral, never committed, never reused across processes.
  return `dev-ephemeral-${randomBytes(24).toString("hex")}`;
}

export function resolveDatabaseUrl(isProduction: boolean): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    if (isProduction) {
      throw new Error(
        "DATABASE_URL is required in production (there is no committed dev fallback any more).",
      );
    }
    throw new Error(
      "DATABASE_URL is required (copy .env.example to .env; the committed dev fallback was removed in W5G).",
    );
  }
  return url;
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
  globals: [SiteSettings],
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