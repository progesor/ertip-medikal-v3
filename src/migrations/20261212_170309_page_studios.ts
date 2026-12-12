import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_stage_display" AS ENUM('spotlight', 'cards', 'compact');
  CREATE TYPE "public"."enum__stage_v_display" AS ENUM('spotlight', 'cards', 'compact');
  ALTER TYPE "public"."enum_pages_blocks_media_text_layout_mode" ADD VALUE 'disclosure' BEFORE 'split';
  ALTER TYPE "public"."enum_cat_showcase_layout_mode" ADD VALUE 'strip' BEFORE 'grid';
  ALTER TYPE "public"."enum__pages_v_blocks_media_text_layout_mode" ADD VALUE 'disclosure' BEFORE 'split';
  ALTER TYPE "public"."enum__cat_showcase_v_layout_mode" ADD VALUE 'strip' BEFORE 'grid';
  CREATE TABLE "scene_points" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "product_id" integer,
    "x" numeric DEFAULT 50,
    "y" numeric DEFAULT 50,
    "title" varchar,
    "description" varchar,
    "feature" varchar,
    "image_id" integer
  );

  CREATE TABLE "scene" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "button_text" varchar,
    "button_link" varchar,
    "film_product_id" integer,
    "film_label" varchar,
    "block_name" varchar
  );

  CREATE TABLE "stage_items" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "product_id" integer,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "show_film" boolean DEFAULT true
  );

  CREATE TABLE "stage" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "display" "enum_stage_display" DEFAULT 'cards',
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "button_text" varchar,
    "button_link" varchar,
    "block_name" varchar
  );

  CREATE TABLE "guide_steps" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "text" varchar
  );

  CREATE TABLE "guide_links" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "button_text" varchar,
    "button_link" varchar
  );

  CREATE TABLE "guide" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "button_text" varchar,
    "button_link" varchar,
    "links_title" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_scene_v_points" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "product_id" integer,
    "x" numeric DEFAULT 50,
    "y" numeric DEFAULT 50,
    "title" varchar,
    "description" varchar,
    "feature" varchar,
    "image_id" integer,
    "_uuid" varchar
  );

  CREATE TABLE "_scene_v" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "button_text" varchar,
    "button_link" varchar,
    "film_product_id" integer,
    "film_label" varchar,
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_stage_v_items" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "product_id" integer,
    "title" varchar,
    "description" varchar,
    "image_id" integer,
    "show_film" boolean DEFAULT true,
    "_uuid" varchar
  );

  CREATE TABLE "_stage_v" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "display" "enum__stage_v_display" DEFAULT 'cards',
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "button_text" varchar,
    "button_link" varchar,
    "_uuid" varchar,
    "block_name" varchar
  );

  CREATE TABLE "_guide_v_steps" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "text" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_guide_v_links" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "button_text" varchar,
    "button_link" varchar,
    "_uuid" varchar
  );

  CREATE TABLE "_guide_v" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_path" text NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "eyebrow" varchar,
    "title" varchar,
    "description" varchar,
    "button_text" varchar,
    "button_link" varchar,
    "links_title" varchar,
    "_uuid" varchar,
    "block_name" varchar
  );

  ALTER TABLE "scene_points" ADD CONSTRAINT "scene_points_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "scene_points" ADD CONSTRAINT "scene_points_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "scene_points" ADD CONSTRAINT "scene_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."scene"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "scene" ADD CONSTRAINT "scene_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "scene" ADD CONSTRAINT "scene_film_product_id_products_id_fk" FOREIGN KEY ("film_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "scene" ADD CONSTRAINT "scene_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stage_items" ADD CONSTRAINT "stage_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stage_items" ADD CONSTRAINT "stage_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stage_items" ADD CONSTRAINT "stage_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."stage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "stage" ADD CONSTRAINT "stage_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guide_steps" ADD CONSTRAINT "guide_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guide"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guide_links" ADD CONSTRAINT "guide_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."guide"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "guide" ADD CONSTRAINT "guide_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_scene_v_points" ADD CONSTRAINT "_scene_v_points_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_scene_v_points" ADD CONSTRAINT "_scene_v_points_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_scene_v_points" ADD CONSTRAINT "_scene_v_points_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_scene_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_scene_v" ADD CONSTRAINT "_scene_v_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_scene_v" ADD CONSTRAINT "_scene_v_film_product_id_products_id_fk" FOREIGN KEY ("film_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_scene_v" ADD CONSTRAINT "_scene_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stage_v_items" ADD CONSTRAINT "_stage_v_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_stage_v_items" ADD CONSTRAINT "_stage_v_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_stage_v_items" ADD CONSTRAINT "_stage_v_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_stage_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_stage_v" ADD CONSTRAINT "_stage_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guide_v_steps" ADD CONSTRAINT "_guide_v_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guide_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guide_v_links" ADD CONSTRAINT "_guide_v_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_guide_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_guide_v" ADD CONSTRAINT "_guide_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "scene_points_order_idx" ON "scene_points" USING btree ("_order");
  CREATE INDEX "scene_points_parent_id_idx" ON "scene_points" USING btree ("_parent_id");
  CREATE INDEX "scene_points_locale_idx" ON "scene_points" USING btree ("_locale");
  CREATE INDEX "scene_points_product_idx" ON "scene_points" USING btree ("product_id");
  CREATE INDEX "scene_points_image_idx" ON "scene_points" USING btree ("image_id");
  CREATE INDEX "scene_order_idx" ON "scene" USING btree ("_order");
  CREATE INDEX "scene_parent_id_idx" ON "scene" USING btree ("_parent_id");
  CREATE INDEX "scene_path_idx" ON "scene" USING btree ("_path");
  CREATE INDEX "scene_locale_idx" ON "scene" USING btree ("_locale");
  CREATE INDEX "scene_image_idx" ON "scene" USING btree ("image_id");
  CREATE INDEX "scene_film_product_idx" ON "scene" USING btree ("film_product_id");
  CREATE INDEX "stage_items_order_idx" ON "stage_items" USING btree ("_order");
  CREATE INDEX "stage_items_parent_id_idx" ON "stage_items" USING btree ("_parent_id");
  CREATE INDEX "stage_items_locale_idx" ON "stage_items" USING btree ("_locale");
  CREATE INDEX "stage_items_product_idx" ON "stage_items" USING btree ("product_id");
  CREATE INDEX "stage_items_image_idx" ON "stage_items" USING btree ("image_id");
  CREATE INDEX "stage_order_idx" ON "stage" USING btree ("_order");
  CREATE INDEX "stage_parent_id_idx" ON "stage" USING btree ("_parent_id");
  CREATE INDEX "stage_path_idx" ON "stage" USING btree ("_path");
  CREATE INDEX "stage_locale_idx" ON "stage" USING btree ("_locale");
  CREATE INDEX "guide_steps_order_idx" ON "guide_steps" USING btree ("_order");
  CREATE INDEX "guide_steps_parent_id_idx" ON "guide_steps" USING btree ("_parent_id");
  CREATE INDEX "guide_steps_locale_idx" ON "guide_steps" USING btree ("_locale");
  CREATE INDEX "guide_links_order_idx" ON "guide_links" USING btree ("_order");
  CREATE INDEX "guide_links_parent_id_idx" ON "guide_links" USING btree ("_parent_id");
  CREATE INDEX "guide_links_locale_idx" ON "guide_links" USING btree ("_locale");
  CREATE INDEX "guide_order_idx" ON "guide" USING btree ("_order");
  CREATE INDEX "guide_parent_id_idx" ON "guide" USING btree ("_parent_id");
  CREATE INDEX "guide_path_idx" ON "guide" USING btree ("_path");
  CREATE INDEX "guide_locale_idx" ON "guide" USING btree ("_locale");
  CREATE INDEX "_scene_v_points_order_idx" ON "_scene_v_points" USING btree ("_order");
  CREATE INDEX "_scene_v_points_parent_id_idx" ON "_scene_v_points" USING btree ("_parent_id");
  CREATE INDEX "_scene_v_points_locale_idx" ON "_scene_v_points" USING btree ("_locale");
  CREATE INDEX "_scene_v_points_product_idx" ON "_scene_v_points" USING btree ("product_id");
  CREATE INDEX "_scene_v_points_image_idx" ON "_scene_v_points" USING btree ("image_id");
  CREATE INDEX "_scene_v_order_idx" ON "_scene_v" USING btree ("_order");
  CREATE INDEX "_scene_v_parent_id_idx" ON "_scene_v" USING btree ("_parent_id");
  CREATE INDEX "_scene_v_path_idx" ON "_scene_v" USING btree ("_path");
  CREATE INDEX "_scene_v_locale_idx" ON "_scene_v" USING btree ("_locale");
  CREATE INDEX "_scene_v_image_idx" ON "_scene_v" USING btree ("image_id");
  CREATE INDEX "_scene_v_film_product_idx" ON "_scene_v" USING btree ("film_product_id");
  CREATE INDEX "_stage_v_items_order_idx" ON "_stage_v_items" USING btree ("_order");
  CREATE INDEX "_stage_v_items_parent_id_idx" ON "_stage_v_items" USING btree ("_parent_id");
  CREATE INDEX "_stage_v_items_locale_idx" ON "_stage_v_items" USING btree ("_locale");
  CREATE INDEX "_stage_v_items_product_idx" ON "_stage_v_items" USING btree ("product_id");
  CREATE INDEX "_stage_v_items_image_idx" ON "_stage_v_items" USING btree ("image_id");
  CREATE INDEX "_stage_v_order_idx" ON "_stage_v" USING btree ("_order");
  CREATE INDEX "_stage_v_parent_id_idx" ON "_stage_v" USING btree ("_parent_id");
  CREATE INDEX "_stage_v_path_idx" ON "_stage_v" USING btree ("_path");
  CREATE INDEX "_stage_v_locale_idx" ON "_stage_v" USING btree ("_locale");
  CREATE INDEX "_guide_v_steps_order_idx" ON "_guide_v_steps" USING btree ("_order");
  CREATE INDEX "_guide_v_steps_parent_id_idx" ON "_guide_v_steps" USING btree ("_parent_id");
  CREATE INDEX "_guide_v_steps_locale_idx" ON "_guide_v_steps" USING btree ("_locale");
  CREATE INDEX "_guide_v_links_order_idx" ON "_guide_v_links" USING btree ("_order");
  CREATE INDEX "_guide_v_links_parent_id_idx" ON "_guide_v_links" USING btree ("_parent_id");
  CREATE INDEX "_guide_v_links_locale_idx" ON "_guide_v_links" USING btree ("_locale");
  CREATE INDEX "_guide_v_order_idx" ON "_guide_v" USING btree ("_order");
  CREATE INDEX "_guide_v_parent_id_idx" ON "_guide_v" USING btree ("_parent_id");
  CREATE INDEX "_guide_v_path_idx" ON "_guide_v" USING btree ("_path");
  CREATE INDEX "_guide_v_locale_idx" ON "_guide_v" USING btree ("_locale");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "scene_points" CASCADE;
  DROP TABLE "scene" CASCADE;
  DROP TABLE "stage_items" CASCADE;
  DROP TABLE "stage" CASCADE;
  DROP TABLE "guide_steps" CASCADE;
  DROP TABLE "guide_links" CASCADE;
  DROP TABLE "guide" CASCADE;
  DROP TABLE "_scene_v_points" CASCADE;
  DROP TABLE "_scene_v" CASCADE;
  DROP TABLE "_stage_v_items" CASCADE;
  DROP TABLE "_stage_v" CASCADE;
  DROP TABLE "_guide_v_steps" CASCADE;
  DROP TABLE "_guide_v_links" CASCADE;
  DROP TABLE "_guide_v" CASCADE;
  ALTER TABLE "pages_blocks_media_text" ALTER COLUMN "layout_mode" SET DATA TYPE text;
  ALTER TABLE "pages_blocks_media_text" ALTER COLUMN "layout_mode" SET DEFAULT 'split'::text;
  DROP TYPE "public"."enum_pages_blocks_media_text_layout_mode";
  CREATE TYPE "public"."enum_pages_blocks_media_text_layout_mode" AS ENUM('split', 'wrap');
  ALTER TABLE "pages_blocks_media_text" ALTER COLUMN "layout_mode" SET DEFAULT 'split'::"public"."enum_pages_blocks_media_text_layout_mode";
  ALTER TABLE "pages_blocks_media_text" ALTER COLUMN "layout_mode" SET DATA TYPE "public"."enum_pages_blocks_media_text_layout_mode" USING "layout_mode"::"public"."enum_pages_blocks_media_text_layout_mode";
  ALTER TABLE "cat_showcase" ALTER COLUMN "layout_mode" SET DATA TYPE text;
  ALTER TABLE "cat_showcase" ALTER COLUMN "layout_mode" SET DEFAULT 'grid'::text;
  DROP TYPE "public"."enum_cat_showcase_layout_mode";
  CREATE TYPE "public"."enum_cat_showcase_layout_mode" AS ENUM('grid', 'featured', 'compact');
  ALTER TABLE "cat_showcase" ALTER COLUMN "layout_mode" SET DEFAULT 'grid'::"public"."enum_cat_showcase_layout_mode";
  ALTER TABLE "cat_showcase" ALTER COLUMN "layout_mode" SET DATA TYPE "public"."enum_cat_showcase_layout_mode" USING "layout_mode"::"public"."enum_cat_showcase_layout_mode";
  ALTER TABLE "_pages_v_blocks_media_text" ALTER COLUMN "layout_mode" SET DATA TYPE text;
  ALTER TABLE "_pages_v_blocks_media_text" ALTER COLUMN "layout_mode" SET DEFAULT 'split'::text;
  DROP TYPE "public"."enum__pages_v_blocks_media_text_layout_mode";
  CREATE TYPE "public"."enum__pages_v_blocks_media_text_layout_mode" AS ENUM('split', 'wrap');
  ALTER TABLE "_pages_v_blocks_media_text" ALTER COLUMN "layout_mode" SET DEFAULT 'split'::"public"."enum__pages_v_blocks_media_text_layout_mode";
  ALTER TABLE "_pages_v_blocks_media_text" ALTER COLUMN "layout_mode" SET DATA TYPE "public"."enum__pages_v_blocks_media_text_layout_mode" USING "layout_mode"::"public"."enum__pages_v_blocks_media_text_layout_mode";
  ALTER TABLE "_cat_showcase_v" ALTER COLUMN "layout_mode" SET DATA TYPE text;
  ALTER TABLE "_cat_showcase_v" ALTER COLUMN "layout_mode" SET DEFAULT 'grid'::text;
  DROP TYPE "public"."enum__cat_showcase_v_layout_mode";
  CREATE TYPE "public"."enum__cat_showcase_v_layout_mode" AS ENUM('grid', 'featured', 'compact');
  ALTER TABLE "_cat_showcase_v" ALTER COLUMN "layout_mode" SET DEFAULT 'grid'::"public"."enum__cat_showcase_v_layout_mode";
  ALTER TABLE "_cat_showcase_v" ALTER COLUMN "layout_mode" SET DATA TYPE "public"."enum__cat_showcase_v_layout_mode" USING "layout_mode"::"public"."enum__cat_showcase_v_layout_mode";
  DROP TYPE "public"."enum_stage_display";
  DROP TYPE "public"."enum__stage_v_display";`)
}
