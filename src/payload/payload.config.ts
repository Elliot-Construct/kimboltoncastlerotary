import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { buildConfig } from "payload";
import { Spikes } from "./collections/Spikes";
import { Users } from "./collections/Users";

const dirname = path.dirname(fileURLToPath(import.meta.url));

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  collections: [Users, Spikes],
  db: postgresAdapter({
    pool: {
      connectionString:
        process.env.DATABASE_URL ??
        "postgres://postgres:postgres@localhost:15432/kcr_dev",
    },
    // Dev/compose convenience: create schema on boot. Production uses migrations.
    push: process.env.PAYLOAD_DB_PUSH === "true",
  }),
  secret: process.env.PAYLOAD_SECRET ?? "dev-only-payload-secret",
  serverURL: process.env.PAYLOAD_SERVERURL ?? "http://localhost:3000",
});