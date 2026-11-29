import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Postgres cannot remove enum values easily; down is a no-op.
  await db.execute(sql`
  ALTER TYPE "public"."_locales" ADD VALUE IF NOT EXISTS 'en';
  ALTER TYPE "public"."enum__pages_v_published_locale" ADD VALUE IF NOT EXISTS 'en';
  ALTER TYPE "public"."enum__posts_v_published_locale" ADD VALUE IF NOT EXISTS 'en';
  ALTER TYPE "public"."enum__events_v_published_locale" ADD VALUE IF NOT EXISTS 'en';
  ALTER TYPE "public"."enum_tenants_enabled_locales" ADD VALUE IF NOT EXISTS 'en';
  ALTER TYPE "public"."enum_tenants_default_locale" ADD VALUE IF NOT EXISTS 'en';
  `)
}

export async function down(_args: MigrateDownArgs): Promise<void> {
  // Enum values cannot be removed safely in Postgres without recreating types.
}
