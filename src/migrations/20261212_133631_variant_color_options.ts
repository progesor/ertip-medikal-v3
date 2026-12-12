import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Preserve the calibrated studio tones as editable attribute data. Only the two
// original sample cards match. No runtime product or palette detection is needed.
const samples = [
  {
    "Beyaz": "#eceaeb",
    "Mavi": "#99d7e7",
    "Bordo": "#6c2537",
    "Siyah": "#323233",
    "Koyu Gri": "#535257",
    "Turuncu": "#f69115",
    "Açık Yeşil": "#c3df89",
    "Açık Gri": "#bfc1c5",
    "Mürdüm": "#9c3565",
    "Vizon": "#937f74",
    "Bej": "#dfdaca"
  },
  {
    "Beyaz": "#edebeb",
    "Bej": "#e3dfcf",
    "Sütlü Kahve": "#b59e8e",
    "Kahverengi": "#79523a",
    "Açık Gri": "#c7c8cc",
    "Gri": "#9b9a9f",
    "Koyu Gri": "#505054",
    "Siyah": "#363737",
    "Açık Yeşil": "#c8de95",
    "Mavi": "#a7dceb",
    "Turuncu": "#fa9923",
    "Kırmızı": "#f51b1f",
    "Bordo": "#6c2a3a",
    "Mürdüm": "#a94773"
  }
];

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_products_attributes_swatch_mode" AS ENUM('auto', 'color', 'text');
  CREATE TYPE "public"."enum__products_v_version_attributes_swatch_mode" AS ENUM('auto', 'color', 'text');
  ALTER TABLE "products_attributes" ADD COLUMN "swatch_mode" "enum_products_attributes_swatch_mode" DEFAULT 'auto';
  ALTER TABLE "products_attributes" ADD COLUMN "swatch_colors" jsonb;
  ALTER TABLE "_products_v_version_attributes" ADD COLUMN "swatch_mode" "enum__products_v_version_attributes_swatch_mode" DEFAULT 'auto';
  ALTER TABLE "_products_v_version_attributes" ADD COLUMN "swatch_colors" jsonb;
  ALTER TABLE "theme_settings" ADD COLUMN "variant_colors" jsonb;`)

  for (const table of ["products_attributes", "_products_v_version_attributes"]) {
    for (const colors of samples) {
      await db.execute(sql`
        UPDATE ${sql.identifier(table)} AS a
        SET "swatch_colors" = ${JSON.stringify(colors)}::jsonb
        WHERE a."name" = 'Döşeme' AND a."swatch_colors" IS NULL
          AND ARRAY(SELECT trim(v) FROM unnest(string_to_array(a."values", '-')) AS t(v) ORDER BY 1)
            = ARRAY(SELECT jsonb_object_keys(${JSON.stringify(colors)}::jsonb) ORDER BY 1)
      `)
    }
  }
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "products_attributes" DROP COLUMN "swatch_mode";
  ALTER TABLE "products_attributes" DROP COLUMN "swatch_colors";
  ALTER TABLE "_products_v_version_attributes" DROP COLUMN "swatch_mode";
  ALTER TABLE "_products_v_version_attributes" DROP COLUMN "swatch_colors";
  ALTER TABLE "theme_settings" DROP COLUMN "variant_colors";
  DROP TYPE "public"."enum_products_attributes_swatch_mode";
  DROP TYPE "public"."enum__products_v_version_attributes_swatch_mode";`)
}
