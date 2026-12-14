import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages_blocks_contact_form" ADD COLUMN "quick_contact_second_phone" varchar;
    ALTER TABLE "_pages_v_blocks_contact_form" ADD COLUMN "quick_contact_second_phone" varchar;
  `)

  // Seed the existing English preview once. Clearing the field in the editor must stick.
  const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.NEXT_PUBLIC_SERVER_URL?.trim())?.replace(/\/$/, '')
  if (site !== 'https://ertip.progesor.net') return

  await db.execute(sql`
    WITH candidates AS (
      SELECT f.id, vf.id AS version_block, extra.phone, count(*) OVER () AS matches
      FROM pages_locales l
      JOIN pages p ON p.id = l._parent_id AND p._status = 'published'
      JOIN pages_blocks_contact_form f ON f._parent_id = p.id AND f._locale = l._locale
      JOIN _pages_v v ON v.parent_id = p.id AND v.latest AND v.version__status = 'published'
      JOIN _pages_v_blocks_contact_form vf ON vf._parent_id = v.id AND vf._locale = l._locale AND vf._uuid = f.id
      JOIN pages_blocks_location b ON b._parent_id = p.id AND b._locale = l._locale
      JOIN pages_blocks_location_locations loc ON loc._parent_id = b.id AND loc._locale = l._locale
      JOIN page_location_phones extra ON extra._parent_id = loc.id AND extra._locale = l._locale
      LEFT JOIN site_settings_locales s ON s._locale = l._locale
      WHERE l.slug = 'contact' AND l._locale = 'en'
        AND f.quick_contact_second_phone IS NULL AND vf.quick_contact_second_phone IS NULL
        AND regexp_replace(coalesce(nullif(trim(f.quick_contact_phone), ''), s.contact_phone), '[^0-9]', '', 'g')
          = regexp_replace(loc.phone, '[^0-9]', '', 'g')
        AND extra.phone ~ '[0-9]'
        AND regexp_replace(extra.phone, '[^0-9]', '', 'g') <> regexp_replace(loc.phone, '[^0-9]', '', 'g')
    ), updated AS (
      UPDATE pages_blocks_contact_form f SET quick_contact_second_phone = c.phone
      FROM candidates c WHERE c.matches = 1 AND f.id = c.id
      RETURNING c.version_block, c.phone
    )
    UPDATE _pages_v_blocks_contact_form vf SET quick_contact_second_phone = u.phone
    FROM updated u WHERE vf.id = u.version_block;
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages_blocks_contact_form" DROP COLUMN "quick_contact_second_phone";
    ALTER TABLE "_pages_v_blocks_contact_form" DROP COLUMN "quick_contact_second_phone";
  `)
}
