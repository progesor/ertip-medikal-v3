import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "cat_showcase_tiles" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "category_id" integer,
    "title" varchar,
    "image_id" integer
  );

  CREATE TABLE "_cat_showcase_v_tiles" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "category_id" integer,
    "title" varchar,
    "image_id" integer,
    "_uuid" varchar
  );

  ALTER TABLE "cat_showcase_tiles" ADD CONSTRAINT "cat_showcase_tiles_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cat_showcase_tiles" ADD CONSTRAINT "cat_showcase_tiles_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "cat_showcase_tiles" ADD CONSTRAINT "cat_showcase_tiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."cat_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_cat_showcase_v_tiles" ADD CONSTRAINT "_cat_showcase_v_tiles_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cat_showcase_v_tiles" ADD CONSTRAINT "_cat_showcase_v_tiles_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_cat_showcase_v_tiles" ADD CONSTRAINT "_cat_showcase_v_tiles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_cat_showcase_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "cat_showcase_tiles_order_idx" ON "cat_showcase_tiles" USING btree ("_order");
  CREATE INDEX "cat_showcase_tiles_parent_id_idx" ON "cat_showcase_tiles" USING btree ("_parent_id");
  CREATE INDEX "cat_showcase_tiles_locale_idx" ON "cat_showcase_tiles" USING btree ("_locale");
  CREATE INDEX "cat_showcase_tiles_category_idx" ON "cat_showcase_tiles" USING btree ("category_id");
  CREATE INDEX "cat_showcase_tiles_image_idx" ON "cat_showcase_tiles" USING btree ("image_id");
  CREATE INDEX "_cat_showcase_v_tiles_order_idx" ON "_cat_showcase_v_tiles" USING btree ("_order");
  CREATE INDEX "_cat_showcase_v_tiles_parent_id_idx" ON "_cat_showcase_v_tiles" USING btree ("_parent_id");
  CREATE INDEX "_cat_showcase_v_tiles_locale_idx" ON "_cat_showcase_v_tiles" USING btree ("_locale");
  CREATE INDEX "_cat_showcase_v_tiles_category_idx" ON "_cat_showcase_v_tiles" USING btree ("category_id");
  CREATE INDEX "_cat_showcase_v_tiles_image_idx" ON "_cat_showcase_v_tiles" USING btree ("image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "cat_showcase_tiles" CASCADE;
  DROP TABLE "_cat_showcase_v_tiles" CASCADE;`)
}
