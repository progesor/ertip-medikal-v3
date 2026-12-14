import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_roles_page_scope" AS ENUM('all', 'selected');
  ALTER TYPE "public"."enum_users_role" ADD VALUE 'custom';
  CREATE TABLE "roles" (
    "id" serial PRIMARY KEY NOT NULL,
    "system_key" varchar,
    "name" varchar NOT NULL,
    "description" varchar,
    "grants" jsonb DEFAULT '{}'::jsonb NOT NULL,
    "page_scope" "enum_roles_page_scope" DEFAULT 'all' NOT NULL,
    "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
    "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );

  CREATE TABLE "roles_rels" (
    "id" serial PRIMARY KEY NOT NULL,
    "order" integer,
    "parent_id" integer NOT NULL,
    "path" varchar NOT NULL,
    "pages_id" integer
  );

  ALTER TABLE "users" ADD COLUMN "access_role_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "roles_id" integer;
  ALTER TABLE "roles_rels" ADD CONSTRAINT "roles_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "roles_rels" ADD CONSTRAINT "roles_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  CREATE UNIQUE INDEX "roles_system_key_idx" ON "roles" USING btree ("system_key");
  CREATE UNIQUE INDEX "roles_name_idx" ON "roles" USING btree ("name");
  CREATE INDEX "roles_updated_at_idx" ON "roles" USING btree ("updated_at");
  CREATE INDEX "roles_created_at_idx" ON "roles" USING btree ("created_at");
  CREATE INDEX "roles_rels_order_idx" ON "roles_rels" USING btree ("order");
  CREATE INDEX "roles_rels_parent_idx" ON "roles_rels" USING btree ("parent_id");
  CREATE INDEX "roles_rels_path_idx" ON "roles_rels" USING btree ("path");
  CREATE INDEX "roles_rels_pages_id_idx" ON "roles_rels" USING btree ("pages_id");
  ALTER TABLE "users" ADD CONSTRAINT "users_access_role_id_roles_id_fk" FOREIGN KEY ("access_role_id") REFERENCES "public"."roles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_roles_fk" FOREIGN KEY ("roles_id") REFERENCES "public"."roles"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_access_role_idx" ON "users" USING btree ("access_role_id");
  CREATE INDEX "payload_locked_documents_rels_roles_id_idx" ON "payload_locked_documents_rels" USING btree ("roles_id");
  INSERT INTO "roles" ("system_key","name","description","grants") VALUES
  ('editor','İçerik Editörü','Mevcut editör hesaplarının ortak rolü. İzinlerdeki değişiklikler tüm editörlere uygulanır.',
   '{"products":["read","create","update"],"categories":["read","create","update"],"media":["read","create","update"],"review":["read"],
     "catalogs":["read","create","update"],"catalog-outputs":["read"],"studio":["read"],
     "pages":["read","create","update"],"news":["read","create","update"],"news-categories":["read","create","update"],
     "main-menu":["read","update"],"site-settings":["read","update"],"themeSettings":["read"]}'::jsonb);`)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DO $ BEGIN
     IF EXISTS (SELECT 1 FROM "users" WHERE "role"::text = 'custom') THEN
       RAISE EXCEPTION 'Reassign custom roles before rolling back role management.';
     END IF;
   END $;
   ALTER TABLE "users" DROP COLUMN "access_role_id";
   ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "roles_id";
   DROP TABLE "roles_rels";
   DROP TABLE "roles";
   ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
   ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE text;
   DROP TYPE "public"."enum_users_role";
   CREATE TYPE "public"."enum_users_role" AS ENUM('admin','editor');
   ALTER TABLE "users" ALTER COLUMN "role" SET DATA TYPE "public"."enum_users_role" USING "role"::"public"."enum_users_role";
   ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'editor'::"public"."enum_users_role";
   DROP TYPE "public"."enum_roles_page_scope";`)
}
