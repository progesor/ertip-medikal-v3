import { type MigrateUpArgs, sql } from "@payloadcms/db-postgres";

// Keep PostgreSQL's original enum ordering and avoid rewriting every localized table.
// New enum values can only be used after this migration has committed.
export async function up({ db }: MigrateUpArgs) {
  for (const type of ["_locales", "enum__products_v_published_locale", "enum__pages_v_published_locale", "enum__news_v_published_locale"]) {
    await db.execute(sql`ALTER TYPE ${sql.identifier(type)} ADD VALUE IF NOT EXISTS 'pt-br'`);
    await db.execute(sql`ALTER TYPE ${sql.identifier(type)} ADD VALUE IF NOT EXISTS 'es'`);
  }
  await db.execute(sql`
    ALTER TABLE "ertip_ui_text_overrides" DROP CONSTRAINT IF EXISTS "ertip_ui_text_overrides_locale_check";
    ALTER TABLE "ertip_ui_text_overrides" ALTER COLUMN "locale" TYPE varchar(16);
    ALTER TABLE "ertip_ui_text_overrides" ADD CONSTRAINT "ertip_ui_text_overrides_locale_check"
      CHECK ("locale" IN ('tr','en','pt-br','es'));
  `);
}

export async function down(): Promise<void> {
  throw new Error("Removing locales can discard editorial changes. Restore a pre-migration backup instead.");
}
