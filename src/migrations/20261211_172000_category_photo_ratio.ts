import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TYPE "public"."enum_cat_showcase_image_ratio" ADD VALUE IF NOT EXISTS '3:2';
    ALTER TYPE "public"."enum__cat_showcase_v_image_ratio" ADD VALUE IF NOT EXISTS '3:2';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  // Restore supported values without rebuilding enums or deleting page history.
  await db.execute(sql`
    UPDATE "cat_showcase" SET "image_ratio" = '4:3' WHERE "image_ratio"::text = '3:2';
    UPDATE "_cat_showcase_v" SET "image_ratio" = '4:3' WHERE "image_ratio"::text = '3:2';
  `)
}
