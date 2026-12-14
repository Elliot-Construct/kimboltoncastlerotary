import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events" ADD COLUMN "feed_source" varchar;
  ALTER TABLE "events" ADD COLUMN "external_id" varchar;
  ALTER TABLE "events" ADD COLUMN "all_day" boolean DEFAULT false;
  ALTER TABLE "events" ADD COLUMN "content_hash" varchar;
  ALTER TABLE "events" ADD COLUMN "revision" numeric DEFAULT 0;
  ALTER TABLE "events" ADD COLUMN "first_seen_at" timestamp(3) with time zone;
  ALTER TABLE "events" ADD COLUMN "last_seen_at" timestamp(3) with time zone;
  ALTER TABLE "_events_v" ADD COLUMN "version_feed_source" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_external_id" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_all_day" boolean DEFAULT false;
  ALTER TABLE "_events_v" ADD COLUMN "version_content_hash" varchar;
  ALTER TABLE "_events_v" ADD COLUMN "version_revision" numeric DEFAULT 0;
  ALTER TABLE "_events_v" ADD COLUMN "version_first_seen_at" timestamp(3) with time zone;
  ALTER TABLE "_events_v" ADD COLUMN "version_last_seen_at" timestamp(3) with time zone;
  ALTER TABLE "imported_items" ADD COLUMN "feed_source" varchar NOT NULL;
  ALTER TABLE "imported_items" ADD COLUMN "content_hash" varchar;
  ALTER TABLE "imported_items" ADD COLUMN "revision" numeric DEFAULT 0;
  ALTER TABLE "imported_items" ADD COLUMN "first_seen_at" timestamp(3) with time zone;
  ALTER TABLE "imported_items" ADD COLUMN "last_seen_at" timestamp(3) with time zone;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "events" DROP COLUMN "feed_source";
  ALTER TABLE "events" DROP COLUMN "external_id";
  ALTER TABLE "events" DROP COLUMN "all_day";
  ALTER TABLE "events" DROP COLUMN "content_hash";
  ALTER TABLE "events" DROP COLUMN "revision";
  ALTER TABLE "events" DROP COLUMN "first_seen_at";
  ALTER TABLE "events" DROP COLUMN "last_seen_at";
  ALTER TABLE "_events_v" DROP COLUMN "version_feed_source";
  ALTER TABLE "_events_v" DROP COLUMN "version_external_id";
  ALTER TABLE "_events_v" DROP COLUMN "version_all_day";
  ALTER TABLE "_events_v" DROP COLUMN "version_content_hash";
  ALTER TABLE "_events_v" DROP COLUMN "version_revision";
  ALTER TABLE "_events_v" DROP COLUMN "version_first_seen_at";
  ALTER TABLE "_events_v" DROP COLUMN "version_last_seen_at";
  ALTER TABLE "imported_items" DROP COLUMN "feed_source";
  ALTER TABLE "imported_items" DROP COLUMN "content_hash";
  ALTER TABLE "imported_items" DROP COLUMN "revision";
  ALTER TABLE "imported_items" DROP COLUMN "first_seen_at";
  ALTER TABLE "imported_items" DROP COLUMN "last_seen_at";`)
}
