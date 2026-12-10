import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "page_location_phones" (
    "_order" integer NOT NULL,
    "_parent_id" varchar NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" varchar PRIMARY KEY NOT NULL,
    "label" varchar,
    "phone" varchar
  );

  CREATE TABLE "_page_location_phones_v" (
    "_order" integer NOT NULL,
    "_parent_id" integer NOT NULL,
    "_locale" "_locales" NOT NULL,
    "id" serial PRIMARY KEY NOT NULL,
    "label" varchar,
    "phone" varchar,
    "_uuid" varchar
  );

  ALTER TABLE "site_settings_locales" ADD COLUMN "contact_email" varchar;
  ALTER TABLE "site_settings_locales" ADD COLUMN "contact_phone" varchar;
  ALTER TABLE "page_location_phones" ADD CONSTRAINT "page_location_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_location_locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_page_location_phones_v" ADD CONSTRAINT "_page_location_phones_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_location_locations"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "page_location_phones_order_idx" ON "page_location_phones" USING btree ("_order");
  CREATE INDEX "page_location_phones_parent_id_idx" ON "page_location_phones" USING btree ("_parent_id");
  CREATE INDEX "page_location_phones_locale_idx" ON "page_location_phones" USING btree ("_locale");
  CREATE INDEX "_page_location_phones_v_order_idx" ON "_page_location_phones_v" USING btree ("_order");
  CREATE INDEX "_page_location_phones_v_parent_id_idx" ON "_page_location_phones_v" USING btree ("_parent_id");
  CREATE INDEX "_page_location_phones_v_locale_idx" ON "_page_location_phones_v" USING btree ("_locale");
  INSERT INTO "site_settings_locales" ("_parent_id", "_locale", "contact_email", "contact_phone")
    SELECT s.id, locale, s.contact_email, s.contact_phone
    FROM "site_settings" s CROSS JOIN unnest(enum_range(NULL::_locales)) locale
    ON CONFLICT ("_locale", "_parent_id") DO UPDATE SET
      contact_email = COALESCE(site_settings_locales.contact_email, EXCLUDED.contact_email),
      contact_phone = COALESCE(site_settings_locales.contact_phone, EXCLUDED.contact_phone);
  -- Retain the legacy columns so the previous container can still serve requests
  -- during a rolling deployment. New Payload schemas use the locale columns.
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "page_location_phones" CASCADE;
  DROP TABLE "_page_location_phones_v" CASCADE;
  UPDATE "site_settings" s SET
    contact_email = l.contact_email,
    contact_phone = l.contact_phone
  FROM "site_settings_locales" l WHERE l._parent_id = s.id AND l._locale = 'tr';
  ALTER TABLE "site_settings_locales" DROP COLUMN "contact_email";
  ALTER TABLE "site_settings_locales" DROP COLUMN "contact_phone";`)
}
