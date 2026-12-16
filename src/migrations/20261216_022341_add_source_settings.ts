import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   DO $$ BEGIN CREATE TYPE "public"."enum_sources_kind" AS ENUM('news', 'events'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN CREATE TYPE "public"."enum_sources_moderation" AS ENUM('review', 'auto-approve'); EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE TABLE IF NOT EXISTS "site_settings_social_links" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar NOT NULL,
    "url" varchar NOT NULL
  );

  CREATE TABLE IF NOT EXISTS "site_settings" (
    "id" serial PRIMARY KEY NOT NULL,
    "site_name" varchar,
    "tagline" varchar,
    "contact_email" varchar,
    "address" varchar,
    "updated_at" timestamp(3) with time zone,
    "created_at" timestamp(3) with time zone
  );

  CREATE TABLE IF NOT EXISTS "site_settings_texts" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer NOT NULL,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "text" varchar
  );

  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "feed_source_id" varchar;
  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "kind" "enum_sources_kind" DEFAULT 'news' NOT NULL;
  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "attribution" varchar;
  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "enabled" boolean DEFAULT true;
  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "auto_publish" boolean DEFAULT false;
  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "excerpt_limit" numeric DEFAULT 500;
  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "allow_images" boolean DEFAULT false;
  ALTER TABLE "sources" ADD COLUMN IF NOT EXISTS "moderation" "enum_sources_moderation" DEFAULT 'review';
  DO $$ BEGIN
  ALTER TABLE "site_settings_social_links" ADD CONSTRAINT "site_settings_social_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  DO $$ BEGIN
  ALTER TABLE "site_settings_texts" ADD CONSTRAINT "site_settings_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  EXCEPTION WHEN duplicate_object THEN NULL; END $$;
  CREATE INDEX IF NOT EXISTS "site_settings_social_links_order_idx" ON "site_settings_social_links" USING btree ("_order");
  CREATE INDEX IF NOT EXISTS "site_settings_social_links_parent_id_idx" ON "site_settings_social_links" USING btree ("_parent_id");
  CREATE INDEX IF NOT EXISTS "site_settings_texts_order_parent" ON "site_settings_texts" USING btree ("order","parent_id");
  CREATE UNIQUE INDEX IF NOT EXISTS "sources_feed_source_id_idx" ON "sources" USING btree ("feed_source_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_social_links" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_texts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_settings_social_links" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_texts" CASCADE;
  DROP INDEX "sources_feed_source_id_idx";
  ALTER TABLE "sources" DROP COLUMN "feed_source_id";
  ALTER TABLE "sources" DROP COLUMN "kind";
  ALTER TABLE "sources" DROP COLUMN "attribution";
  ALTER TABLE "sources" DROP COLUMN "enabled";
  ALTER TABLE "sources" DROP COLUMN "auto_publish";
  ALTER TABLE "sources" DROP COLUMN "excerpt_limit";
  ALTER TABLE "sources" DROP COLUMN "allow_images";
  ALTER TABLE "sources" DROP COLUMN "moderation";
  DROP TYPE "public"."enum_sources_kind";
  DROP TYPE "public"."enum_sources_moderation";`)
}
