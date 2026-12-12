import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" ADD COLUMN "show_accessories" boolean DEFAULT false;
  ALTER TABLE "products_locales" ADD COLUMN "accessory_title" varchar;
  ALTER TABLE "_products_v" ADD COLUMN "version_show_accessories" boolean DEFAULT false;
  ALTER TABLE "_products_v_locales" ADD COLUMN "version_accessory_title" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP COLUMN "show_accessories";
  ALTER TABLE "products_locales" DROP COLUMN "accessory_title";
  ALTER TABLE "_products_v" DROP COLUMN "version_show_accessories";
  ALTER TABLE "_products_v_locales" DROP COLUMN "version_accessory_title";`)
}
