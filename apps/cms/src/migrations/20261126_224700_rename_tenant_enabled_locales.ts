import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  // Field renamed from `locales` → `enabledLocales` to avoid colliding with Payload's
  // localization table suffix (`tenants_locales` / `_locales`).
  // Idempotent: local push may already have created the renamed objects.
  await db.execute(sql`
  DO $$ BEGIN
    ALTER TYPE "public"."enum_tenants_locales" RENAME TO "enum_tenants_enabled_locales";
  EXCEPTION
    WHEN undefined_object THEN null;
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "tenants_locales" RENAME TO "tenants_enabled_locales";
  EXCEPTION
    WHEN undefined_table THEN null;
    WHEN duplicate_table THEN null;
  END $$;

  DO $$ BEGIN
    ALTER TABLE "tenants_enabled_locales" RENAME CONSTRAINT "tenants_locales_parent_fk" TO "tenants_enabled_locales_parent_fk";
  EXCEPTION
    WHEN undefined_object THEN null;
    WHEN duplicate_object THEN null;
  END $$;

  DO $$ BEGIN
    ALTER INDEX "tenants_locales_order_idx" RENAME TO "tenants_enabled_locales_order_idx";
  EXCEPTION
    WHEN undefined_object THEN null;
    WHEN duplicate_table THEN null;
  END $$;

  DO $$ BEGIN
    ALTER INDEX "tenants_locales_parent_idx" RENAME TO "tenants_enabled_locales_parent_idx";
  EXCEPTION
    WHEN undefined_object THEN null;
    WHEN duplicate_table THEN null;
  END $$;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER INDEX "tenants_enabled_locales_parent_idx" RENAME TO "tenants_locales_parent_idx";
  ALTER INDEX "tenants_enabled_locales_order_idx" RENAME TO "tenants_locales_order_idx";
  ALTER TABLE "tenants_enabled_locales" RENAME CONSTRAINT "tenants_enabled_locales_parent_fk" TO "tenants_locales_parent_fk";
  ALTER TABLE "tenants_enabled_locales" RENAME TO "tenants_locales";
  ALTER TYPE "public"."enum_tenants_enabled_locales" RENAME TO "enum_tenants_locales";
  `)
}
