import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_locales" ADD COLUMN "localized_film_landscape_id" integer;
  ALTER TABLE "products_locales" ADD COLUMN "localized_film_portrait_id" integer;
  ALTER TABLE "products_locales" ADD COLUMN "localized_film_poster_id" integer;
  ALTER TABLE "products_locales" ADD COLUMN "localized_film_duration" numeric;
  ALTER TABLE "_products_v_locales" ADD COLUMN "version_localized_film_landscape_id" integer;
  ALTER TABLE "_products_v_locales" ADD COLUMN "version_localized_film_portrait_id" integer;
  ALTER TABLE "_products_v_locales" ADD COLUMN "version_localized_film_poster_id" integer;
  ALTER TABLE "_products_v_locales" ADD COLUMN "version_localized_film_duration" numeric;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_localized_film_landscape_id_media_id_fk" FOREIGN KEY ("localized_film_landscape_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_localized_film_portrait_id_media_id_fk" FOREIGN KEY ("localized_film_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_localized_film_poster_id_media_id_fk" FOREIGN KEY ("localized_film_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_locales" ADD CONSTRAINT "_products_v_locales_version_localized_film_landscape_id_media_id_fk" FOREIGN KEY ("version_localized_film_landscape_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_locales" ADD CONSTRAINT "_products_v_locales_version_localized_film_portrait_id_media_id_fk" FOREIGN KEY ("version_localized_film_portrait_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_products_v_locales" ADD CONSTRAINT "_products_v_locales_version_localized_film_poster_id_media_id_fk" FOREIGN KEY ("version_localized_film_poster_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "products_localized_film_localized_film_landscape_idx" ON "products_locales" USING btree ("localized_film_landscape_id");
  CREATE INDEX "products_localized_film_localized_film_portrait_idx" ON "products_locales" USING btree ("localized_film_portrait_id");
  CREATE INDEX "products_localized_film_localized_film_poster_idx" ON "products_locales" USING btree ("localized_film_poster_id");
  CREATE INDEX "_products_v_version_localized_film_version_localized_fil_idx" ON "_products_v_locales" USING btree ("version_localized_film_landscape_id");
  CREATE INDEX "_products_v_version_localized_film_version_localized_f_1_idx" ON "_products_v_locales" USING btree ("version_localized_film_portrait_id");
  CREATE INDEX "_products_v_version_localized_film_version_localized_f_2_idx" ON "_products_v_locales" USING btree ("version_localized_film_poster_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_locales" DROP CONSTRAINT "products_locales_localized_film_landscape_id_media_id_fk";

  ALTER TABLE "products_locales" DROP CONSTRAINT "products_locales_localized_film_portrait_id_media_id_fk";

  ALTER TABLE "products_locales" DROP CONSTRAINT "products_locales_localized_film_poster_id_media_id_fk";

  ALTER TABLE "_products_v_locales" DROP CONSTRAINT "_products_v_locales_version_localized_film_landscape_id_media_id_fk";

  ALTER TABLE "_products_v_locales" DROP CONSTRAINT "_products_v_locales_version_localized_film_portrait_id_media_id_fk";

  ALTER TABLE "_products_v_locales" DROP CONSTRAINT "_products_v_locales_version_localized_film_poster_id_media_id_fk";

  DROP INDEX "products_localized_film_localized_film_landscape_idx";
  DROP INDEX "products_localized_film_localized_film_portrait_idx";
  DROP INDEX "products_localized_film_localized_film_poster_idx";
  DROP INDEX "_products_v_version_localized_film_version_localized_fil_idx";
  DROP INDEX "_products_v_version_localized_film_version_localized_f_1_idx";
  DROP INDEX "_products_v_version_localized_film_version_localized_f_2_idx";
  ALTER TABLE "products_locales" DROP COLUMN "localized_film_landscape_id";
  ALTER TABLE "products_locales" DROP COLUMN "localized_film_portrait_id";
  ALTER TABLE "products_locales" DROP COLUMN "localized_film_poster_id";
  ALTER TABLE "products_locales" DROP COLUMN "localized_film_duration";
  ALTER TABLE "_products_v_locales" DROP COLUMN "version_localized_film_landscape_id";
  ALTER TABLE "_products_v_locales" DROP COLUMN "version_localized_film_portrait_id";
  ALTER TABLE "_products_v_locales" DROP COLUMN "version_localized_film_poster_id";
  ALTER TABLE "_products_v_locales" DROP COLUMN "version_localized_film_duration";`)
}
