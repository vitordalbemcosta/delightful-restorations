import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" ALTER COLUMN "hero_text" SET DEFAULT 'One-of-a-kind restored vintage furniture, plus restoration and refinishing for your own pieces, in Saint Paul, Minnesota.';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "homepage" ALTER COLUMN "hero_text" SET DEFAULT 'Furniture restoration, refinishing and one-of-a-kind vintage pieces in Saint Paul, Minnesota.';`)
}
