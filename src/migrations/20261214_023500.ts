/* eslint-disable @typescript-eslint/no-unused-vars */
import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

/**
 * W5E: the shared `statusField` offers draft/review/published, but the
 * original migration created the status enums with only ('draft','published').
 * A contributor body-manipulation downgrade writes `review` (W5G §14.2), so
 * the enums must accept it. Adds 'review' to every status-bearing enum
 * (base tables + version tables).
 */
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TYPE "public"."enum_news_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum__news_v_version_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum_projects_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum__projects_v_version_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum_events_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum__events_v_version_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum_people_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum__people_v_version_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum_impact_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum__impact_v_version_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum_reports_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum__reports_v_version_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum_opportunities_status" ADD VALUE IF NOT EXISTS 'review';
  ALTER TYPE "public"."enum__opportunities_v_version_status" ADD VALUE IF NOT EXISTS 'review';
  `);
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Postgres cannot drop enum values without rebuilding; down is a no-op
  // (an extra allowed value is harmless).
}