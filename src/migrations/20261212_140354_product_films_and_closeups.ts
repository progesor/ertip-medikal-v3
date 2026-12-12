import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_variants" ADD COLUMN "variant_detail_id" integer;
  ALTER TABLE "products" ADD COLUMN "promo_film_id" integer;
  ALTER TABLE "products" ADD COLUMN "promo_film_mobile_id" integer;
  ALTER TABLE "products" ADD COLUMN "promo_film_poster_id" integer;
  ALTER TABLE "_products_v_version_variants" ADD COLUMN "variant_detail_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_promo_film_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_promo_film_mobile_id" integer;
  ALTER TABLE "_products_v" ADD COLUMN "version_promo_film_poster_id" integer;
  ALTER TABLE "products_variants" ADD CONSTRAINT "products_variants_variant_detail_id_media_id_fk" FOREIGN KEY ("variant_detail_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_promo_film_id_media_id_fk" FOREIGN KEY ("promo_film_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_promo_film_mobile_id_media_id_fk" FOREIGN KEY ("promo_film_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_promo_film_poster_id_media_id_fk" FOREIGN KEY ("promo_film_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_version_variants" ADD CONSTRAINT "_products_v_version_variants_variant_detail_id_media_id_fk" FOREIGN KEY ("variant_detail_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_promo_film_id_media_id_fk" FOREIGN KEY ("version_promo_film_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_promo_film_mobile_id_media_id_fk" FOREIGN KEY ("version_promo_film_mobile_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v" ADD CONSTRAINT "_products_v_version_promo_film_poster_id_media_id_fk" FOREIGN KEY ("version_promo_film_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_variants_variant_detail_idx" ON "products_variants" USING btree ("variant_detail_id");
  CREATE INDEX "products_promo_film_idx" ON "products" USING btree ("promo_film_id");
  CREATE INDEX "products_promo_film_mobile_idx" ON "products" USING btree ("promo_film_mobile_id");
  CREATE INDEX "products_promo_film_poster_idx" ON "products" USING btree ("promo_film_poster_id");
  CREATE INDEX "_products_v_version_variants_variant_detail_idx" ON "_products_v_version_variants" USING btree ("variant_detail_id");
  CREATE INDEX "_products_v_version_version_promo_film_idx" ON "_products_v" USING btree ("version_promo_film_id");
  CREATE INDEX "_products_v_version_version_promo_film_mobile_idx" ON "_products_v" USING btree ("version_promo_film_mobile_id");
  CREATE INDEX "_products_v_version_version_promo_film_poster_idx" ON "_products_v" USING btree ("version_promo_film_poster_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_variants" DROP CONSTRAINT "products_variants_variant_detail_id_media_id_fk";

  ALTER TABLE "products" DROP CONSTRAINT "products_promo_film_id_media_id_fk";

  ALTER TABLE "products" DROP CONSTRAINT "products_promo_film_mobile_id_media_id_fk";

  ALTER TABLE "products" DROP CONSTRAINT "products_promo_film_poster_id_media_id_fk";

  ALTER TABLE "_products_v_version_variants" DROP CONSTRAINT "_products_v_version_variants_variant_detail_id_media_id_fk";

  ALTER TABLE "_products_v" DROP CONSTRAINT "_products_v_version_promo_film_id_media_id_fk";

  ALTER TABLE "_products_v" DROP CONSTRAINT "_products_v_version_promo_film_mobile_id_media_id_fk";

  ALTER TABLE "_products_v" DROP CONSTRAINT "_products_v_version_promo_film_poster_id_media_id_fk";

  DROP INDEX "products_variants_variant_detail_idx";
  DROP INDEX "products_promo_film_idx";
  DROP INDEX "products_promo_film_mobile_idx";
  DROP INDEX "products_promo_film_poster_idx";
  DROP INDEX "_products_v_version_variants_variant_detail_idx";
  DROP INDEX "_products_v_version_version_promo_film_idx";
  DROP INDEX "_products_v_version_version_promo_film_mobile_idx";
  DROP INDEX "_products_v_version_version_promo_film_poster_idx";
  ALTER TABLE "products_variants" DROP COLUMN "variant_detail_id";
  ALTER TABLE "products" DROP COLUMN "promo_film_id";
  ALTER TABLE "products" DROP COLUMN "promo_film_mobile_id";
  ALTER TABLE "products" DROP COLUMN "promo_film_poster_id";
  ALTER TABLE "_products_v_version_variants" DROP COLUMN "variant_detail_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_promo_film_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_promo_film_mobile_id";
  ALTER TABLE "_products_v" DROP COLUMN "version_promo_film_poster_id";`)
}
