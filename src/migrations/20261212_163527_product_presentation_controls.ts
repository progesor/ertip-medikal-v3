import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "products_studio_details" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "image_id" integer,
    "zoom" numeric DEFAULT 1,
    "focus_x" numeric DEFAULT 50,
    "focus_y" numeric DEFAULT 50
  );

  CREATE TABLE "products_studio_details_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" varchar NOT NULL
  );

  CREATE TABLE "_products_v_version_studio_details" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "image_id" integer,
    "zoom" numeric DEFAULT 1,
    "focus_x" numeric DEFAULT 50,
    "focus_y" numeric DEFAULT 50,
    "_uuid" varchar
  );

  CREATE TABLE "_products_v_version_studio_details_locales" (
    "label" varchar,
    "id" serial PRIMARY KEY NOT NULL,
    "_locale" "_locales" NOT NULL,
    "_parent_id" integer NOT NULL
  );

  ALTER TABLE "products" ADD COLUMN "catalog_image_id" integer;
  ALTER TABLE "products" ADD COLUMN "show_product_film" boolean DEFAULT false;
  ALTER TABLE "products" ADD COLUMN "film_duration" numeric;
  ALTER TABLE "products" ADD COLUMN "film_animation" boolean DEFAULT false;
  ALTER TABLE "products" ADD COLUMN "show_close_ups" boolean DEFAULT false;
  ALTER TABLE "products" ADD COLUMN "close_up_image_id" integer;
  ALTER TABLE "products" ADD COLUMN "show_studio_details" boolean DEFAULT false;
  ALTER TABLE "products_locales" ADD COLUMN "film_caption" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_catalog_image_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_show_product_film" boolean DEFAULT false;
  ALTER TABLE "_products_v" ADD COLUMN "version_film_duration" numeric;
  ALTER TABLE "_products_v" ADD COLUMN "version_film_animation" boolean DEFAULT false;
  ALTER TABLE "_products_v" ADD COLUMN "version_show_close_ups" boolean DEFAULT false;
  ALTER TABLE "_products_v" ADD COLUMN "version_close_up_image_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_show_studio_details" boolean DEFAULT false;
  ALTER TABLE "_products_v_locales" ADD COLUMN "version_film_caption" varchar;
  UPDATE "products" SET "show_product_film" = true WHERE "promo_film_id" IS NOT NULL;
  UPDATE "_products_v" SET "version_show_product_film" = true WHERE "version_promo_film_id" IS NOT NULL;
  ALTER TABLE "products_studio_details" ADD CONSTRAINT "products_studio_details_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_studio_details" ADD CONSTRAINT "products_studio_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_studio_details_locales" ADD CONSTRAINT "products_studio_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products_studio_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_studio_details" ADD CONSTRAINT "_products_v_version_studio_details_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_version_studio_details" ADD CONSTRAINT "_products_v_version_studio_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_products_v_version_studio_details_locales" ADD CONSTRAINT "_products_v_version_studio_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_products_v_version_studio_details"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "products_studio_details_order_idx" ON "products_studio_details" USING btree ("_order");
  CREATE INDEX "products_studio_details_parent_id_idx" ON "products_studio_details" USING btree ("_parent_id");
  CREATE INDEX "products_studio_details_image_idx" ON "products_studio_details" USING btree ("image_id");
  CREATE UNIQUE INDEX "products_studio_details_locales_locale_parent_id_unique" ON "products_studio_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_studio_details_locales_parent_id_idx" ON "products_studio_details_locales" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_studio_details_order_idx" ON "_products_v_version_studio_details" USING btree ("_order");
  CREATE INDEX "_products_v_version_studio_details_parent_id_idx" ON "_products_v_version_studio_details" USING btree ("_parent_id");
  CREATE INDEX "_products_v_version_studio_details_image_idx" ON "_products_v_version_studio_details" USING btree ("image_id");
  CREATE UNIQUE INDEX "_products_v_version_studio_details_locales_locale_parent_id_" ON "_products_v_version_studio_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_products_v_version_studio_details_locales_parent_id_idx" ON "_products_v_version_studio_details_locales" USING btree ("_parent_id");
  ALTER TABLE "products" ADD CONSTRAINT "products_catalog_image_id_media_id_fk" FOREIGN KEY ("catalog_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_close_up_image_id_media_id_fk" FOREIGN KEY ("close_up_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_catalog_image_id_media_id_fk" FOREIGN KEY ("version_catalog_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_close_up_image_id_media_id_fk" FOREIGN KEY ("version_close_up_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_catalog_image_idx" ON "products" USING btree ("catalog_image_id");
  CREATE INDEX "products_close_up_image_idx" ON "products" USING btree ("close_up_image_id");
  CREATE INDEX "_products_v_version_version_catalog_image_idx" ON "_products_v" USING btree ("version_catalog_image_id");
  CREATE INDEX "_products_v_version_version_close_up_image_idx" ON "_products_v" USING btree ("version_close_up_image_id");`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_studio_details" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "products_studio_details_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_studio_details" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_products_v_version_studio_details_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "products_studio_details" CASCADE;
  DROP TABLE "products_studio_details_locales" CASCADE;
  DROP TABLE "_products_v_version_studio_details" CASCADE;
  DROP TABLE "_products_v_version_studio_details_locales" CASCADE;
  ALTER TABLE "products" DROP CONSTRAINT "products_catalog_image_id_media_id_fk";

  ALTER TABLE "products" DROP CONSTRAINT "products_close_up_image_id_media_id_fk";

  ALTER TABLE "_products_v" DROP CONSTRAINT "_products_v_version_catalog_image_id_media_id_fk";

  ALTER TABLE "_products_v" DROP CONSTRAINT "_products_v_version_close_up_image_id_media_id_fk";

  DROP INDEX "products_catalog_image_idx";
  DROP INDEX "products_close_up_image_idx";
  DROP INDEX "_products_v_version_version_catalog_image_idx";
  DROP INDEX "_products_v_version_version_close_up_image_idx";
  ALTER TABLE "products" DROP COLUMN "catalog_image_id";
  ALTER TABLE "products" DROP COLUMN "show_product_film";
  ALTER TABLE "products" DROP COLUMN "film_duration";
  ALTER TABLE "products" DROP COLUMN "film_animation";
  ALTER TABLE "products" DROP COLUMN "show_close_ups";
  ALTER TABLE "products" DROP COLUMN "close_up_image_id";
  ALTER TABLE "products" DROP COLUMN "show_studio_details";
  ALTER TABLE "products_locales" DROP COLUMN "film_caption";
  ALTER TABLE "_products_v" DROP COLUMN "version_catalog_image_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_show_product_film";
  ALTER TABLE "_products_v" DROP COLUMN "version_film_duration";
  ALTER TABLE "_products_v" DROP COLUMN "version_film_animation";
  ALTER TABLE "_products_v" DROP COLUMN "version_show_close_ups";
  ALTER TABLE "_products_v" DROP COLUMN "version_close_up_image_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_show_studio_details";
  ALTER TABLE "_products_v_locales" DROP COLUMN "version_film_caption";`)
}
