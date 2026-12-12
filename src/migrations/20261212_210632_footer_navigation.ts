import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_locales" ADD COLUMN "footer_show_product_groups" boolean DEFAULT true;
  ALTER TABLE "site_settings_locales" ADD COLUMN "footer_design_credit" varchar DEFAULT 'Progesor Creating';
  ALTER TABLE "site_settings_locales" ADD COLUMN "footer_design_url" varchar DEFAULT 'https://progesor.com/';`)
  // Apply copy edits only on the test storefront. Existing drafts and older versions stay untouched.
  const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.NEXT_PUBLIC_SERVER_URL?.trim())?.replace(/\/$/, '')
  if (site !== 'https://ertip.progesor.net') return

  const home = sql`SELECT p.id FROM pages p JOIN pages_locales l ON l._parent_id = p.id
    WHERE p._status = 'published' AND l.slug = 'home'`
  const published = sql`SELECT id FROM _pages_v WHERE latest IS TRUE AND version__status = 'published'
    AND parent_id IN (${home})`

  for (const version of [false, true]) {
    const parents = version ? published : home
    const scene = sql.identifier(version ? '_scene_v' : 'scene')
    const story = sql.identifier(version ? '_pages_v_blocks_media_text' : 'pages_blocks_media_text')
    const guide = sql.identifier(version ? '_guide_v' : 'guide')
    const steps = sql.identifier(version ? '_guide_v_steps' : 'guide_steps')
    const links = sql.identifier(version ? '_guide_v_links' : 'guide_links')
    const guides = sql`SELECT id FROM ${guide} WHERE _parent_id IN (${parents})`
    await db.execute(sql`
      UPDATE ${scene} SET description = 'İstanbul’da ürettiğimiz el aletlerini, mikromotorları ve medikal koltukları inceleyin. Seçtiğiniz ürünler için tek teklif alın.'
        WHERE _parent_id IN (${parents}) AND _locale = 'tr'
        AND description = 'Punch, penset, mikromotor ve koltuk modellerini inceleyin. Seçtiğiniz ürünler için tek seferde teklif alın.';
      UPDATE ${scene} SET description = 'Explore the instruments, micromotors and treatment chairs we manufacture in Istanbul. Request one quote for your selection.'
        WHERE _parent_id IN (${parents}) AND _locale = 'en'
        AND description = 'Explore punches, forceps, micromotors and treatment chairs. Request one quote for your selection.';
      UPDATE ${story} SET eyebrow = 'ERTIP MEDİKAL'
        WHERE _parent_id IN (${parents}) AND _locale = 'tr' AND eyebrow = 'ERTIP MEDICAL';
      UPDATE ${story} SET content = replace(replace(content::text, 'teklif listenize', 'teklif sepetinize'), 'your quote list', 'your quote cart')::jsonb
        WHERE _parent_id IN (${parents}) AND layout_mode = 'disclosure'
        AND (content::text LIKE '%teklif listenize%' OR content::text LIKE '%your quote list%');
      UPDATE ${steps} SET "text" = replace(replace("text", 'teklif listenize', 'teklif sepetinize'), 'your quote list', 'your quote cart')
        WHERE _parent_id IN (${guides}) AND ("text" LIKE '%teklif listenize%' OR "text" LIKE '%your quote list%');
      UPDATE ${links} SET button_text = CASE WHEN button_text = 'Teklif listem' THEN 'Teklif Sepeti' ELSE 'Quote Cart' END
        WHERE _parent_id IN (${guides}) AND button_link = '/quote-cart' AND button_text IN ('Teklif listem', 'My quote list');
    `)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_locales" DROP COLUMN "footer_show_product_groups";
  ALTER TABLE "site_settings_locales" DROP COLUMN "footer_design_credit";
  ALTER TABLE "site_settings_locales" DROP COLUMN "footer_design_url";`)
}
