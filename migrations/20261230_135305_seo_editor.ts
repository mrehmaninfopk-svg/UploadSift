import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "uploadsift"."posts" ADD COLUMN "author_name" varchar;
  ALTER TABLE "uploadsift"."posts" ADD COLUMN "published_at" timestamp(3) with time zone;
  ALTER TABLE "uploadsift"."posts" ADD COLUMN "focus_keyword" varchar;
  ALTER TABLE "uploadsift"."posts" ADD COLUMN "no_index" boolean DEFAULT false;
  ALTER TABLE "uploadsift"."_posts_v" ADD COLUMN "version_author_name" varchar;
  ALTER TABLE "uploadsift"."_posts_v" ADD COLUMN "version_published_at" timestamp(3) with time zone;
  ALTER TABLE "uploadsift"."_posts_v" ADD COLUMN "version_focus_keyword" varchar;
  ALTER TABLE "uploadsift"."_posts_v" ADD COLUMN "version_no_index" boolean DEFAULT false;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "uploadsift"."posts" DROP COLUMN "author_name";
  ALTER TABLE "uploadsift"."posts" DROP COLUMN "published_at";
  ALTER TABLE "uploadsift"."posts" DROP COLUMN "focus_keyword";
  ALTER TABLE "uploadsift"."posts" DROP COLUMN "no_index";
  ALTER TABLE "uploadsift"."_posts_v" DROP COLUMN "version_author_name";
  ALTER TABLE "uploadsift"."_posts_v" DROP COLUMN "version_published_at";
  ALTER TABLE "uploadsift"."_posts_v" DROP COLUMN "version_focus_keyword";
  ALTER TABLE "uploadsift"."_posts_v" DROP COLUMN "version_no_index";`)
}
