import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_feed_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum_pages_blocks_feed_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_pages_blocks_feed_link_appearance" AS ENUM('default', 'outline');
  CREATE TYPE "public"."enum_pages_blocks_feed_source" AS ENUM('posts', 'events');
  CREATE TYPE "public"."enum_pages_blocks_feed_selection" AS ENUM('latest', 'featured');
  CREATE TYPE "public"."enum__pages_v_blocks_feed_layout" AS ENUM('list', 'grid');
  CREATE TYPE "public"."enum__pages_v_blocks_feed_link_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum__pages_v_blocks_feed_link_appearance" AS ENUM('default', 'outline');
  CREATE TYPE "public"."enum__pages_v_blocks_feed_source" AS ENUM('posts', 'events');
  CREATE TYPE "public"."enum__pages_v_blocks_feed_selection" AS ENUM('latest', 'featured');
  CREATE TABLE "pages_blocks_feed" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"layout" "enum_pages_blocks_feed_layout" DEFAULT 'list',
  	"image_id" integer,
  	"link_type" "enum_pages_blocks_feed_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_appearance" "enum_pages_blocks_feed_link_appearance" DEFAULT 'default',
  	"source" "enum_pages_blocks_feed_source" DEFAULT 'posts',
  	"selection" "enum_pages_blocks_feed_selection" DEFAULT 'latest',
  	"limit" numeric DEFAULT 3,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_feed_locales" (
  	"headline" varchar,
  	"description" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_feed" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"layout" "enum__pages_v_blocks_feed_layout" DEFAULT 'list',
  	"image_id" integer,
  	"link_type" "enum__pages_v_blocks_feed_link_type" DEFAULT 'reference',
  	"link_new_tab" boolean,
  	"link_url" varchar,
  	"link_appearance" "enum__pages_v_blocks_feed_link_appearance" DEFAULT 'default',
  	"source" "enum__pages_v_blocks_feed_source" DEFAULT 'posts',
  	"selection" "enum__pages_v_blocks_feed_selection" DEFAULT 'latest',
  	"limit" numeric DEFAULT 3,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_feed_locales" (
  	"headline" varchar,
  	"description" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "posts" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "_posts_v" ADD COLUMN "version_featured" boolean DEFAULT false;
  ALTER TABLE "events" ADD COLUMN "featured" boolean DEFAULT false;
  ALTER TABLE "_events_v" ADD COLUMN "version_featured" boolean DEFAULT false;
  ALTER TABLE "pages_blocks_feed" ADD CONSTRAINT "pages_blocks_feed_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_feed" ADD CONSTRAINT "pages_blocks_feed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feed_locales" ADD CONSTRAINT "pages_blocks_feed_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_feed"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feed" ADD CONSTRAINT "_pages_v_blocks_feed_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feed" ADD CONSTRAINT "_pages_v_blocks_feed_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feed_locales" ADD CONSTRAINT "_pages_v_blocks_feed_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_feed"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_feed_order_idx" ON "pages_blocks_feed" USING btree ("_order");
  CREATE INDEX "pages_blocks_feed_parent_id_idx" ON "pages_blocks_feed" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feed_path_idx" ON "pages_blocks_feed" USING btree ("_path");
  CREATE INDEX "pages_blocks_feed_image_idx" ON "pages_blocks_feed" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_feed_locales_locale_parent_id_unique" ON "pages_blocks_feed_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_feed_order_idx" ON "_pages_v_blocks_feed" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feed_parent_id_idx" ON "_pages_v_blocks_feed" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feed_path_idx" ON "_pages_v_blocks_feed" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_feed_image_idx" ON "_pages_v_blocks_feed" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_feed_locales_locale_parent_id_unique" ON "_pages_v_blocks_feed_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "posts_featured_idx" ON "posts" USING btree ("featured");
  CREATE INDEX "_posts_v_version_version_featured_idx" ON "_posts_v" USING btree ("version_featured");
  CREATE INDEX "events_featured_idx" ON "events" USING btree ("featured");
  CREATE INDEX "_events_v_version_version_featured_idx" ON "_events_v" USING btree ("version_featured");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_feed" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_feed_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_feed" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_feed_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "pages_blocks_feed" CASCADE;
  DROP TABLE "pages_blocks_feed_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_feed" CASCADE;
  DROP TABLE "_pages_v_blocks_feed_locales" CASCADE;
  DROP INDEX "posts_featured_idx";
  DROP INDEX "_posts_v_version_version_featured_idx";
  DROP INDEX "events_featured_idx";
  DROP INDEX "_events_v_version_version_featured_idx";
  ALTER TABLE "posts" DROP COLUMN "featured";
  ALTER TABLE "_posts_v" DROP COLUMN "version_featured";
  ALTER TABLE "events" DROP COLUMN "featured";
  ALTER TABLE "_events_v" DROP COLUMN "version_featured";
  DROP TYPE "public"."enum_pages_blocks_feed_layout";
  DROP TYPE "public"."enum_pages_blocks_feed_link_type";
  DROP TYPE "public"."enum_pages_blocks_feed_link_appearance";
  DROP TYPE "public"."enum_pages_blocks_feed_source";
  DROP TYPE "public"."enum_pages_blocks_feed_selection";
  DROP TYPE "public"."enum__pages_v_blocks_feed_layout";
  DROP TYPE "public"."enum__pages_v_blocks_feed_link_type";
  DROP TYPE "public"."enum__pages_v_blocks_feed_link_appearance";
  DROP TYPE "public"."enum__pages_v_blocks_feed_source";
  DROP TYPE "public"."enum__pages_v_blocks_feed_selection";`)
}
