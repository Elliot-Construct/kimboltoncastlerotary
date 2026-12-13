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
      connectionString:
        process.env.DATABASE_URL ??
        "postgres://postgres:***@localhost:15432/kcr_dev",
    },
    // Forward-only migrations in production; push is dev/compose convenience.
    migrationDir: path.resolve(dirname, "../migrations"),
    push: process.env.PAYLOAD_DB_PUSH === "true",
  }),
  secret: process.env.PAYLOAD_SECRET ?? "dev-only-payload-secret",
  serverURL: process.env.PAYLOAD_SERVERURL ?? "http://localhost:3000",
});