import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_gallery_layout" AS ENUM('auto', 'right', 'bottom');
  CREATE TYPE "public"."enum__products_v_version_gallery_layout" AS ENUM('auto', 'right', 'bottom');
  ALTER TABLE "products" ADD COLUMN "gallery_layout" "enum_products_gallery_layout" DEFAULT 'auto';
  ALTER TABLE "_products_v" ADD COLUMN "version_gallery_layout" "enum__products_v_version_gallery_layout" DEFAULT 'auto';`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products" DROP COLUMN "gallery_layout";
  ALTER TABLE "_products_v" DROP COLUMN "version_gallery_layout";
  DROP TYPE "public"."enum_products_gallery_layout";
  DROP TYPE "public"."enum__products_v_version_gallery_layout";`)
}
