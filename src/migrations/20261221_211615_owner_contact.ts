import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "owner_name" SET DEFAULT 'Kathy Elli';
  ALTER TABLE "site_settings" ALTER COLUMN "phone" SET DEFAULT '(612) 812-8133';`)
  // Fill in Kathy's name and phone (from her business card) on an already-saved
  // Business info, without overwriting anything she has entered.
  await db.execute(sql`
   UPDATE "site_settings" SET "owner_name" = 'Kathy Elli' WHERE "owner_name" IS NULL OR "owner_name" = '';
  UPDATE "site_settings" SET "phone" = '(612) 812-8133' WHERE "phone" IS NULL OR "phone" = '';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings" ALTER COLUMN "owner_name" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "phone" DROP DEFAULT;`)
}
