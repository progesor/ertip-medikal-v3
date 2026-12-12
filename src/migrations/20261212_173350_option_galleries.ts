import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "products_option_galleries" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "primary_value" varchar,
    "secondary_value" varchar
  );

  CREATE TABLE "products_gallery_views" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar,
    "zoom" numeric DEFAULT 1,
    "focus_x" numeric DEFAULT 50,
    "focus_y" numeric DEFAULT 50
  );

  CREATE TABLE "products_visual_guides" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "enabled" boolean DEFAULT true,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "mobile_image_id" integer
  );

  CREATE TABLE "_products_v_version_option_galleries" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "primary_value" varchar,
    "secondary_value" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_products_v_version_gallery_views" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar,
    "zoom" numeric DEFAULT 1,
    "focus_x" numeric DEFAULT 50,
    "focus_y" numeric DEFAULT 50,
    "_uuid" varchar
  );

  CREATE TABLE "_products_v_version_visual_guides" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "enabled" boolean DEFAULT true,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "mobile_image_id" integer,
    "_uuid" varchar
  );

  CREATE TABLE "pages_blocks_visual_guide" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "enabled" boolean DEFAULT true,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "mobile_image_id" integer,
    "block_name" varchar
  );

  CREATE TABLE "_pages_v_blocks_visual_guide" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "enabled" boolean DEFAULT true,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "mobile_image_id" integer,
    "_uuid" varchar,
    "block_name" varchar
  );

  ALTER TABLE "products" ADD COLUMN "use_option_galleries" boolean DEFAULT false;
  ALTER TABLE "products" ADD COLUMN "gallery_attribute" varchar;
  ALTER TABLE "products" ADD COLUMN "gallery_attribute2" varchar;
  ALTER TABLE "products_locales" ADD COLUMN "gallery_note" varchar;
  ALTER TABLE "products_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_use_option_galleries" boolean DEFAULT false;
  ALTER TABLE "_products_v" ADD COLUMN "version_gallery_attribute" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_gallery_attribute2" varchar;
  ALTER TABLE "_products_v_locales" ADD COLUMN "version_gallery_note" varchar;
  ALTER TABLE "_products_v_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "products_option_galleries" ADD CONSTRAINT "products_option_galleries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_gallery_views" ADD CONSTRAINT "products_gallery_views_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_visual_guides" ADD CONSTRAINT "products_visual_guides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_visual_guides" ADD CONSTRAINT "products_visual_guides_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_visual_guides" ADD CONSTRAINT "products_visual_guides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_option_galleries" ADD CONSTRAINT "_products_v_version_option_galleries_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_gallery_views" ADD CONSTRAINT "_products_v_version_gallery_views_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_visual_guides" ADD CONSTRAINT "_products_v_version_visual_guides_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_version_visual_guides" ADD CONSTRAINT "_products_v_version_visual_guides_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_version_visual_guides" ADD CONSTRAINT "_products_v_version_visual_guides_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_visual_guide" ADD CONSTRAINT "pages_blocks_visual_guide_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_visual_guide" ADD CONSTRAINT "pages_blocks_visual_guide_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_visual_guide" ADD CONSTRAINT "pages_blocks_visual_guide_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_visual_guide" ADD CONSTRAINT "_pages_v_blocks_visual_guide_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_visual_guide" ADD CONSTRAINT "_pages_v_blocks_visual_guide_mobile_image_id_media_id_fk" FOREIGN KEY ("mobile_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_visual_guide" ADD CONSTRAINT "_pages_v_blocks_visual_guide_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_option_galleries_order_idx" ON "products_option_galleries" USING btree ("_order");
  CREATE INDEX "products_option_galleries_parent_id_idx" ON "products_option_galleries" USING btree ("_parent_id");
  CREATE INDEX "products_gallery_views_order_idx" ON "products_gallery_views" USING btree ("_order");
  CREATE INDEX "products_gallery_views_parent_id_idx" ON "products_gallery_views" USING btree ("_parent_id");
  CREATE INDEX "products_gallery_views_locale_idx" ON "products_gallery_views" USING btree ("_locale");
  CREATE INDEX "products_visual_guides_order_idx" ON "products_visual_guides" USING btree ("_order");
  CREATE INDEX "products_visual_guides_parent_id_idx" ON "products_visual_guides" USING btree ("_parent_id");
  CREATE INDEX "products_visual_guides_locale_idx" ON "products_visual_guides" USING btree ("_locale");
  CREATE INDEX "products_visual_guides_image_idx" ON "products_visual_guides" USING btree ("image_id");
  CREATE INDEX "products_visual_guides_mobile_image_idx" ON "products_visual_guides" USING btree ("mobile_image_id");
  CREATE INDEX "_products_v_version_option_galleries_order_idx" ON "_products_v_version_option_galleries" USING btree ("_order");
  CREATE INDEX "_products_v_version_option_galleries_parent_id_idx" ON "_products_v_version_option_galleries" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_gallery_views_order_idx" ON "_products_v_version_gallery_views" USING btree ("_order");
  CREATE INDEX "_products_v_version_gallery_views_parent_id_idx" ON "_products_v_version_gallery_views" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_gallery_views_locale_idx" ON "_products_v_version_gallery_views" USING btree ("_locale");
  CREATE INDEX "_products_v_version_visual_guides_order_idx" ON "_products_v_version_visual_guides" USING btree ("_order");
  CREATE INDEX "_products_v_version_visual_guides_parent_id_idx" ON "_products_v_version_visual_guides" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_visual_guides_locale_idx" ON "_products_v_version_visual_guides" USING btree ("_locale");
  CREATE INDEX "_products_v_version_visual_guides_image_idx" ON "_products_v_version_visual_guides" USING btree ("image_id");
  CREATE INDEX "_products_v_version_visual_guides_mobile_image_idx" ON "_products_v_version_visual_guides" USING btree ("mobile_image_id");
  CREATE INDEX "pages_blocks_visual_guide_order_idx" ON "pages_blocks_visual_guide" USING btree ("_order");
  CREATE INDEX "pages_blocks_visual_guide_parent_id_idx" ON "pages_blocks_visual_guide" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_visual_guide_path_idx" ON "pages_blocks_visual_guide" USING btree ("_path");
  CREATE INDEX "pages_blocks_visual_guide_locale_idx" ON "pages_blocks_visual_guide" USING btree ("_locale");
  CREATE INDEX "pages_blocks_visual_guide_image_idx" ON "pages_blocks_visual_guide" USING btree ("image_id");
  CREATE INDEX "pages_blocks_visual_guide_mobile_image_idx" ON "pages_blocks_visual_guide" USING btree ("mobile_image_id");
  CREATE INDEX "_pages_v_blocks_visual_guide_order_idx" ON "_pages_v_blocks_visual_guide" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_visual_guide_parent_id_idx" ON "_pages_v_blocks_visual_guide" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_visual_guide_path_idx" ON "_pages_v_blocks_visual_guide" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_visual_guide_locale_idx" ON "_pages_v_blocks_visual_guide" USING btree ("_locale");
  CREATE INDEX "_pages_v_blocks_visual_guide_image_idx" ON "_pages_v_blocks_visual_guide" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_visual_guide_mobile_image_idx" ON "_pages_v_blocks_visual_guide" USING btree ("mobile_image_id");
  ALTER TABLE "products_rels" ADD CONSTRAINT "products_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_rels" ADD CONSTRAINT "_products_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_rels_media_id_idx" ON "products_rels" USING btree ("media_id");
  CREATE INDEX "_products_v_rels_media_id_idx" ON "_products_v_rels" USING btree ("media_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_option_galleries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_gallery_views" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_visual_guides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_option_galleries" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_gallery_views" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_visual_guides" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "pages_blocks_visual_guide" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_pages_v_blocks_visual_guide" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_option_galleries" CASCADE;
  DROP TABLE "products_gallery_views" CASCADE;
  DROP TABLE "products_visual_guides" CASCADE;
  DROP TABLE "_products_v_version_option_galleries" CASCADE;
  DROP TABLE "_products_v_version_gallery_views" CASCADE;
  DROP TABLE "_products_v_version_visual_guides" CASCADE;
  DROP TABLE "pages_blocks_visual_guide" CASCADE;
  DROP TABLE "_pages_v_blocks_visual_guide" CASCADE;
  ALTER TABLE "products_rels" DROP CONSTRAINT "products_rels_media_fk";

  ALTER TABLE "_products_v_rels" DROP CONSTRAINT "_products_v_rels_media_fk";

  DROP INDEX "products_rels_media_id_idx";
  DROP INDEX "_products_v_rels_media_id_idx";
  ALTER TABLE "products" DROP COLUMN "use_option_galleries";
  ALTER TABLE "products" DROP COLUMN "gallery_attribute";
  ALTER TABLE "products" DROP COLUMN "gallery_attribute2";
  ALTER TABLE "products_locales" DROP COLUMN "gallery_note";
  ALTER TABLE "products_rels" DROP COLUMN "media_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_use_option_galleries";
  ALTER TABLE "_products_v" DROP COLUMN "version_gallery_attribute";
  ALTER TABLE "_products_v" DROP COLUMN "version_gallery_attribute2";
  ALTER TABLE "_products_v_locales" DROP COLUMN "version_gallery_note";
  ALTER TABLE "_products_v_rels" DROP COLUMN "media_id";`)
}
