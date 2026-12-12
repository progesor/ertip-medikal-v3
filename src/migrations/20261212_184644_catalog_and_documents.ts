import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."cert_group" AS ENUM('products', 'quality', 'company', 'distribution');
  CREATE TYPE "public"."cert_language" AS ENUM('tr', 'en', 'both', 'other');
  ALTER TABLE "pages_blocks_contact_form" ALTER COLUMN "quick_contact_description_text" DROP DEFAULT;
  ALTER TABLE "_pages_v_blocks_contact_form" ALTER COLUMN "quick_contact_description_text" DROP DEFAULT;
  ALTER TABLE "categories" ADD COLUMN "menu_order" numeric;
  ALTER TABLE "categories_locales" ADD COLUMN "catalog_heading" varchar;
  ALTER TABLE "categories_locales" ADD COLUMN "menu_label" varchar;
  ALTER TABLE "categories_locales" ADD COLUMN "menu_caption" varchar;
  ALTER TABLE "pages_blocks_certificate_grid_certificates" ADD COLUMN "document_group" "cert_group";
  ALTER TABLE "pages_blocks_certificate_grid_certificates" ADD COLUMN "document_language" "cert_language";
  ALTER TABLE "pages_blocks_contact_form" ADD COLUMN "show_certificates" boolean DEFAULT true;
  ALTER TABLE "_pages_v_blocks_certificate_grid_certificates" ADD COLUMN "document_group" "cert_group";
  ALTER TABLE "_pages_v_blocks_certificate_grid_certificates" ADD COLUMN "document_language" "cert_language";
  ALTER TABLE "_pages_v_blocks_contact_form" ADD COLUMN "show_certificates" boolean DEFAULT true;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_contact_form" ALTER COLUMN "quick_contact_description_text" SET DEFAULT 'Tüm teknik servis talepleri kalite standartlarında kayıt altına alınır.';
  ALTER TABLE "_pages_v_blocks_contact_form" ALTER COLUMN "quick_contact_description_text" SET DEFAULT 'Tüm teknik servis talepleri kalite standartlarında kayıt altına alınır.';
  ALTER TABLE "categories" DROP COLUMN "menu_order";
  ALTER TABLE "categories_locales" DROP COLUMN "catalog_heading";
  ALTER TABLE "categories_locales" DROP COLUMN "menu_label";
  ALTER TABLE "categories_locales" DROP COLUMN "menu_caption";
  ALTER TABLE "pages_blocks_certificate_grid_certificates" DROP COLUMN "document_group";
  ALTER TABLE "pages_blocks_certificate_grid_certificates" DROP COLUMN "document_language";
  ALTER TABLE "pages_blocks_contact_form" DROP COLUMN "show_certificates";
  ALTER TABLE "_pages_v_blocks_certificate_grid_certificates" DROP COLUMN "document_group";
  ALTER TABLE "_pages_v_blocks_certificate_grid_certificates" DROP COLUMN "document_language";
  ALTER TABLE "_pages_v_blocks_contact_form" DROP COLUMN "show_certificates";
  DROP TYPE "public"."cert_group";
  DROP TYPE "public"."cert_language";`)
}
