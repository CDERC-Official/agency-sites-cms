import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  CREATE TYPE "public"."enum_tenants_locales" AS ENUM('fr', 'de');
  CREATE TYPE "public"."enum_tenants_default_locale" AS ENUM('fr', 'de');
  CREATE TABLE "tenants_locales" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_tenants_locales",
  	"id" serial PRIMARY KEY NOT NULL
  );

  ALTER TABLE "tenants" ADD COLUMN "default_locale" "enum_tenants_default_locale" DEFAULT 'fr' NOT NULL;
  ALTER TABLE "tenants" ADD COLUMN "show_language_switcher" boolean DEFAULT false;
  ALTER TABLE "tenants_locales" ADD CONSTRAINT "tenants_locales_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "tenants_locales_order_idx" ON "tenants_locales" USING btree ("order");
  CREATE INDEX "tenants_locales_parent_idx" ON "tenants_locales" USING btree ("parent_id");

  INSERT INTO "tenants_locales" ("order", "parent_id", "value")
  SELECT 1, "id", 'fr'
  FROM "tenants"
  WHERE NOT EXISTS (
    SELECT 1 FROM "tenants_locales" WHERE "tenants_locales"."parent_id" = "tenants"."id"
  );
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE "tenants_locales" CASCADE;
  ALTER TABLE "tenants" DROP COLUMN "default_locale";
  ALTER TABLE "tenants" DROP COLUMN "show_language_switcher";
  DROP TYPE "public"."enum_tenants_locales";
  DROP TYPE "public"."enum_tenants_default_locale";
  `)
}
