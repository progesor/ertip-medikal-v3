import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_page_design" AS ENUM('standard', 'corporate', 'istanbul');
  CREATE TYPE "public"."enum__pages_v_version_page_design" AS ENUM('standard', 'corporate', 'istanbul');
  ALTER TABLE "pages" ADD COLUMN "page_design" "enum_pages_page_design" DEFAULT 'standard';
  ALTER TABLE "_pages_v" ADD COLUMN "version_page_design" "enum__pages_v_version_page_design" DEFAULT 'standard';`)
  // Only opt in the published staging page. Keep all content, drafts and earlier versions intact.
  const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.NEXT_PUBLIC_SERVER_URL?.trim())?.replace(/\/$/, '')
  if (site === 'https://ertip.progesor.net') {
    await db.execute(sql`
      WITH selected AS (
        UPDATE "pages" p SET "page_design" = 'istanbul'
        WHERE p."_status" = 'published' AND EXISTS (
          SELECT 1 FROM "pages_locales" l
          WHERE l."_parent_id" = p.id AND l."_locale" = 'tr' AND l.slug = 'about-us'
        )
        RETURNING p.id
      )
      UPDATE "_pages_v" v SET "version_page_design" = 'istanbul'
      FROM selected WHERE v."parent_id" = selected.id
        AND v."latest" IS TRUE AND v."version__status" = 'published';
    `)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages" DROP COLUMN "page_design";
  ALTER TABLE "_pages_v" DROP COLUMN "version_page_design";
  DROP TYPE "public"."enum_pages_page_design";
  DROP TYPE "public"."enum__pages_v_version_page_design";`)
}
