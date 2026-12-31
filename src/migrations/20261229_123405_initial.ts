import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "uploadsift"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "uploadsift"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "uploadsift"."users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "uploadsift"."users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "uploadsift"."media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"prefix" varchar DEFAULT '',
  	"_objectkey" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar
  );
  
  CREATE TABLE "uploadsift"."posts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"slug" varchar,
  	"summary" varchar,
  	"cover_id" integer,
  	"content" jsonb,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "uploadsift"."enum_posts_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "uploadsift"."_posts_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_slug" varchar,
  	"version_summary" varchar,
  	"version_cover_id" integer,
  	"version_content" jsonb,
  	"version_seo_title" varchar,
  	"version_seo_description" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "uploadsift"."enum__posts_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "uploadsift"."presets" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL,
  	"max_k_b" numeric NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"sort" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "uploadsift"."payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "uploadsift"."payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "uploadsift"."payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer,
  	"media_id" integer,
  	"posts_id" integer,
  	"presets_id" integer
  );
  
  CREATE TABLE "uploadsift"."payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "uploadsift"."payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "uploadsift"."payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "uploadsift"."site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"brand" varchar,
  	"tagline" varchar DEFAULT 'Files that fit the first time.',
  	"contact_email" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "uploadsift"."users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "uploadsift"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uploadsift"."posts" ADD CONSTRAINT "posts_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "uploadsift"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "uploadsift"."_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "uploadsift"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "uploadsift"."_posts_v" ADD CONSTRAINT "_posts_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "uploadsift"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "uploadsift"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "uploadsift"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uploadsift"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "uploadsift"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uploadsift"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "uploadsift"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uploadsift"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_posts_fk" FOREIGN KEY ("posts_id") REFERENCES "uploadsift"."posts"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uploadsift"."payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_presets_fk" FOREIGN KEY ("presets_id") REFERENCES "uploadsift"."presets"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uploadsift"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "uploadsift"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "uploadsift"."payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "uploadsift"."users"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "users_sessions_order_idx" ON "uploadsift"."users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "uploadsift"."users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "uploadsift"."users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "uploadsift"."users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "uploadsift"."users" USING btree ("email");
  CREATE INDEX "media_updated_at_idx" ON "uploadsift"."media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "uploadsift"."media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "uploadsift"."media" USING btree ("filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "uploadsift"."media" USING btree ("sizes_card_filename");
  CREATE UNIQUE INDEX "posts_slug_idx" ON "uploadsift"."posts" USING btree ("slug");
  CREATE INDEX "posts_cover_idx" ON "uploadsift"."posts" USING btree ("cover_id");
  CREATE INDEX "posts_updated_at_idx" ON "uploadsift"."posts" USING btree ("updated_at");
  CREATE INDEX "posts_created_at_idx" ON "uploadsift"."posts" USING btree ("created_at");
  CREATE INDEX "posts__status_idx" ON "uploadsift"."posts" USING btree ("_status");
  CREATE INDEX "_posts_v_parent_idx" ON "uploadsift"."_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "uploadsift"."_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_cover_idx" ON "uploadsift"."_posts_v" USING btree ("version_cover_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "uploadsift"."_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "uploadsift"."_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "uploadsift"."_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "uploadsift"."_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "uploadsift"."_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "uploadsift"."_posts_v" USING btree ("latest");
  CREATE INDEX "presets_updated_at_idx" ON "uploadsift"."presets" USING btree ("updated_at");
  CREATE INDEX "presets_created_at_idx" ON "uploadsift"."presets" USING btree ("created_at");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "uploadsift"."payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "uploadsift"."payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "uploadsift"."payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "uploadsift"."payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "uploadsift"."payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "uploadsift"."payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "uploadsift"."payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "uploadsift"."payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "uploadsift"."payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_posts_id_idx" ON "uploadsift"."payload_locked_documents_rels" USING btree ("posts_id");
  CREATE INDEX "payload_locked_documents_rels_presets_id_idx" ON "uploadsift"."payload_locked_documents_rels" USING btree ("presets_id");
  CREATE INDEX "payload_preferences_key_idx" ON "uploadsift"."payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "uploadsift"."payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "uploadsift"."payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "uploadsift"."payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "uploadsift"."payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "uploadsift"."payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "uploadsift"."payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "uploadsift"."payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "uploadsift"."payload_migrations" USING btree ("created_at");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "uploadsift"."users_sessions" CASCADE;
  DROP TABLE "uploadsift"."users" CASCADE;
  DROP TABLE "uploadsift"."media" CASCADE;
  DROP TABLE "uploadsift"."posts" CASCADE;
  DROP TABLE "uploadsift"."_posts_v" CASCADE;
  DROP TABLE "uploadsift"."presets" CASCADE;
  DROP TABLE "uploadsift"."payload_kv" CASCADE;
  DROP TABLE "uploadsift"."payload_locked_documents" CASCADE;
  DROP TABLE "uploadsift"."payload_locked_documents_rels" CASCADE;
  DROP TABLE "uploadsift"."payload_preferences" CASCADE;
  DROP TABLE "uploadsift"."payload_preferences_rels" CASCADE;
  DROP TABLE "uploadsift"."payload_migrations" CASCADE;
  DROP TABLE "uploadsift"."site_settings" CASCADE;
  DROP TYPE "uploadsift"."enum_posts_status";
  DROP TYPE "uploadsift"."enum__posts_v_version_status";`)
}
