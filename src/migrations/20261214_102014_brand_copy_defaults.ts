import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_news_feed" ALTER COLUMN "description" SET DEFAULT 'Ertıp Medikal''in katıldığı uluslararası fuarlar, eğitimler ve en güncel duyurular.';
  ALTER TABLE "_pages_v_blocks_news_feed" ALTER COLUMN "description" SET DEFAULT 'Ertıp Medikal''in katıldığı uluslararası fuarlar, eğitimler ve en güncel duyurular.';
  ALTER TABLE "site_settings_locales" ALTER COLUMN "header_header_company_name" SET DEFAULT 'Ertıp Medikal';
  ALTER TABLE "site_settings_locales" ALTER COLUMN "footer_copyright" SET DEFAULT '© 2026 Ertıp Medikal. Tüm Hakları Saklıdır.';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_news_feed" ALTER COLUMN "description" SET DEFAULT 'Ertip Medikal''in katıldığı uluslararası fuarlar, eğitimler ve en güncel duyurular.';
  ALTER TABLE "_pages_v_blocks_news_feed" ALTER COLUMN "description" SET DEFAULT 'Ertip Medikal''in katıldığı uluslararası fuarlar, eğitimler ve en güncel duyurular.';
  ALTER TABLE "site_settings_locales" ALTER COLUMN "header_header_company_name" SET DEFAULT 'Ertip Medikal';
  ALTER TABLE "site_settings_locales" ALTER COLUMN "footer_copyright" SET DEFAULT '© 2026 Ertip Medikal. Tüm Hakları Saklıdır.';`)
}
