import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_quote_requests_status" AS ENUM('new', 'replied', 'estimate-sent', 'booked', 'closed');
  CREATE TYPE "public"."enum_quote_requests_inquiry_type" AS ENUM('quote', 'trade', 'piece', 'contact');
  CREATE TYPE "public"."enum_quote_requests_preferred_contact" AS ENUM('email', 'phone', 'text');
  CREATE TYPE "public"."enum_quote_requests_furniture_type" AS ENUM('dresser', 'nightstand', 'sideboard', 'dining-table', 'side-table', 'desk', 'chair', 'bench', 'cabinet', 'bookcase', 'bed', 'mirror', 'other');
  CREATE TYPE "public"."enum_quote_requests_pickup_delivery" AS ENUM('dropoff', 'pickup', 'unsure');
  CREATE TYPE "public"."enum_quote_requests_referral_source" AS ENUM('marketplace', 'instagram', 'facebook', 'google', 'trade-referral', 'word-of-mouth', 'qr', 'other');
  CREATE TYPE "public"."enum_pieces_sale_status" AS ENUM('available', 'reserved', 'sold');
  CREATE TYPE "public"."enum_pieces_furniture_type" AS ENUM('dresser', 'nightstand', 'sideboard', 'dining-table', 'side-table', 'desk', 'chair', 'bench', 'cabinet', 'bookcase', 'bed', 'mirror', 'other');
  CREATE TYPE "public"."enum_pieces_dimensions_unit" AS ENUM('in', 'cm');
  CREATE TYPE "public"."enum_pieces_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pieces_v_version_furniture_type" AS ENUM('dresser', 'nightstand', 'sideboard', 'dining-table', 'side-table', 'desk', 'chair', 'bench', 'cabinet', 'bookcase', 'bed', 'mirror', 'other');
  CREATE TYPE "public"."enum__pieces_v_version_dimensions_unit" AS ENUM('in', 'cm');
  CREATE TYPE "public"."enum__pieces_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_projects_furniture_type" AS ENUM('dresser', 'nightstand', 'sideboard', 'dining-table', 'side-table', 'desk', 'chair', 'bench', 'cabinet', 'bookcase', 'bed', 'mirror', 'other');
  CREATE TYPE "public"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_version_furniture_type" AS ENUM('dresser', 'nightstand', 'sideboard', 'dining-table', 'side-table', 'desk', 'chair', 'bench', 'cabinet', 'bookcase', 'bed', 'mirror', 'other');
  CREATE TYPE "public"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_site_settings_hours_day" AS ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday');
  CREATE TABLE "quote_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_quote_requests_status" DEFAULT 'new',
  	"internal_notes" varchar,
  	"inquiry_type" "enum_quote_requests_inquiry_type" DEFAULT 'quote',
  	"name" varchar NOT NULL,
  	"business_name" varchar,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"preferred_contact" "enum_quote_requests_preferred_contact",
  	"furniture_type" "enum_quote_requests_furniture_type",
  	"service_requested" varchar,
  	"work_wanted" varchar,
  	"dimensions" varchar,
  	"message" varchar,
  	"pickup_delivery" "enum_quote_requests_pickup_delivery",
  	"budget" varchar,
  	"referral_source" "enum_quote_requests_referral_source",
  	"piece_id" integer,
  	"ip_hash" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "quote_requests_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"quote_photos_id" integer
  );
  
  CREATE TABLE "quote_photos" (
  	"id" serial PRIMARY KEY NOT NULL,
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
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar
  );
  
  CREATE TABLE "pieces" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"status" "enum_pieces_sale_status" DEFAULT 'available',
  	"featured" boolean DEFAULT false,
  	"slug" varchar,
  	"is_demo" boolean DEFAULT false,
  	"short_description" varchar,
  	"description" jsonb,
  	"furniture_type" "enum_pieces_furniture_type",
  	"materials" varchar,
  	"dimensions_width" numeric,
  	"dimensions_depth" numeric,
  	"dimensions_height" numeric,
  	"dimensions_unit" "enum_pieces_dimensions_unit" DEFAULT 'in',
  	"featured_image_id" integer,
  	"before_image_id" integer,
  	"restoration_notes" jsonb,
  	"date_completed" timestamp(3) with time zone,
  	"price" numeric,
  	"hide_price" boolean DEFAULT false,
  	"pickup_delivery_information" varchar,
  	"marketplace_url" varchar,
  	"instagram_url" varchar,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_social_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pieces_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pieces_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_pieces_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_status" "enum_pieces_sale_status" DEFAULT 'available',
  	"version_featured" boolean DEFAULT false,
  	"version_slug" varchar,
  	"version_is_demo" boolean DEFAULT false,
  	"version_short_description" varchar,
  	"version_description" jsonb,
  	"version_furniture_type" "enum__pieces_v_version_furniture_type",
  	"version_materials" varchar,
  	"version_dimensions_width" numeric,
  	"version_dimensions_depth" numeric,
  	"version_dimensions_height" numeric,
  	"version_dimensions_unit" "enum__pieces_v_version_dimensions_unit" DEFAULT 'in',
  	"version_featured_image_id" integer,
  	"version_before_image_id" integer,
  	"version_restoration_notes" jsonb,
  	"version_date_completed" timestamp(3) with time zone,
  	"version_price" numeric,
  	"version_hide_price" boolean DEFAULT false,
  	"version_pickup_delivery_information" varchar,
  	"version_marketplace_url" varchar,
  	"version_instagram_url" varchar,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_social_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pieces_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_pieces_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "projects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"featured" boolean DEFAULT false,
  	"slug" varchar,
  	"is_demo" boolean DEFAULT false,
  	"summary" varchar,
  	"story" jsonb,
  	"furniture_type" "enum_projects_furniture_type",
  	"materials" varchar,
  	"work_performed" varchar,
  	"finish" varchar,
  	"completion_date" timestamp(3) with time zone,
  	"related_piece_id" integer,
  	"seo_meta_title" varchar,
  	"seo_meta_description" varchar,
  	"seo_social_image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_projects_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "projects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_projects_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_title" varchar,
  	"version_featured" boolean DEFAULT false,
  	"version_slug" varchar,
  	"version_is_demo" boolean DEFAULT false,
  	"version_summary" varchar,
  	"version_story" jsonb,
  	"version_furniture_type" "enum__projects_v_version_furniture_type",
  	"version_materials" varchar,
  	"version_work_performed" varchar,
  	"version_finish" varchar,
  	"version_completion_date" timestamp(3) with time zone,
  	"version_related_piece_id" integer,
  	"version_seo_meta_title" varchar,
  	"version_seo_meta_description" varchar,
  	"version_seo_social_image_id" integer,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__projects_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"latest" boolean
  );
  
  CREATE TABLE "_projects_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "services" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"show_on_website" boolean DEFAULT false,
  	"order" numeric DEFAULT 10,
  	"summary" varchar NOT NULL,
  	"details" varchar,
  	"image_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "testimonials" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"quote" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"context" varchar,
  	"project_id" integer,
  	"permission_confirmed" boolean DEFAULT false,
  	"published" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"blur_data_u_r_l" varchar,
  	"is_placeholder" boolean DEFAULT false,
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
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_medium_url" varchar,
  	"sizes_medium_width" numeric,
  	"sizes_medium_height" numeric,
  	"sizes_medium_mime_type" varchar,
  	"sizes_medium_filesize" numeric,
  	"sizes_medium_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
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
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"quote_requests_id" integer,
  	"quote_photos_id" integer,
  	"pieces_id" integer,
  	"projects_id" integer,
  	"services_id" integer,
  	"testimonials_id" integer,
  	"media_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "homepage_process" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "homepage" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_headline" varchar DEFAULT 'Old pieces, beautifully reimagined.',
  	"hero_text" varchar DEFAULT 'Furniture restoration, refinishing and one-of-a-kind vintage pieces in Saint Paul, Minnesota.',
  	"hero_image_id" integer,
  	"hero_primary_label" varchar DEFAULT 'Restore Your Furniture',
  	"hero_secondary_label" varchar DEFAULT 'Shop Available Pieces',
  	"featured_project_id" integer,
  	"restore_heading" varchar DEFAULT 'Have a piece to restore?',
  	"restore_text" varchar DEFAULT 'Send a few photos of the dresser, table or chair you can’t part with. I’ll tell you what’s possible and what it would take.',
  	"restore_image_id" integer,
  	"shop_heading" varchar DEFAULT 'Looking for something unique?',
  	"shop_text" varchar DEFAULT 'Restored pieces, finished by hand and ready for a new home. Each one is the only one.',
  	"shop_image_id" integer,
  	"trade_heading" varchar DEFAULT 'For designers, vintage shops & dealers.',
  	"trade_text" varchar DEFAULT 'Open to working with interior designers, antique and vintage shops, resellers, property stylists and other local businesses on pieces that need a second life.',
  	"about_heading" varchar DEFAULT 'Furniture worth keeping.',
  	"about_text" varchar DEFAULT 'A small, independent studio in Saint Paul. Every piece is worked on by hand, one at a time, with the goal of keeping what makes it good and fixing what doesn’t.',
  	"about_image_id" integer,
  	"final_heading" varchar DEFAULT 'Have a piece worth saving?',
  	"final_text" varchar DEFAULT 'Send photos. It only takes a few minutes.',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "page_text_trade_audiences" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar NOT NULL
  );
  
  CREATE TABLE "page_text" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"restoration_heading" varchar DEFAULT 'Furniture restoration & refinishing in Saint Paul.',
  	"restoration_intro" varchar DEFAULT 'Some furniture is worth more than it looks. If you have a solid piece with a tired finish, wobbly joints or dated hardware, it may only need the right attention to feel at home again.',
  	"restoration_note" varchar DEFAULT 'Every piece is different, so every estimate starts with photos. Not every piece is a good candidate, and I’ll tell you honestly if yours isn’t.',
  	"restoration_image_id" integer,
  	"trade_heading" varchar DEFAULT 'Furniture restoration for the Twin Cities trade.',
  	"trade_intro" varchar DEFAULT 'For interior designers, antique and vintage shops, resellers, estate sale companies and property stylists who come across pieces that deserve better.',
  	"trade_body" varchar DEFAULT 'If you regularly find furniture with good bones and a rough finish, I’d like to hear from you. Tell me what you’re working with, how many pieces you usually have and what kind of turnaround you need, and we can figure out whether it’s a fit.',
  	"about_heading" varchar DEFAULT 'About the studio',
  	"about_intro" varchar DEFAULT 'An independent furniture restoration studio in Saint Paul, Minnesota, giving well-made pieces another chapter.',
  	"about_body" jsonb,
  	"about_image_id" integer,
  	"contact_heading" varchar DEFAULT 'Say hello.',
  	"contact_intro" varchar DEFAULT 'Questions about a piece, a project or anything else — send a note.',
  	"quote_heading" varchar DEFAULT 'Request a quote.',
  	"quote_intro" varchar DEFAULT 'Tell me about your piece and add a few photos. The more I can see, the better the estimate. There’s no obligation.',
  	"privacy_body" jsonb,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"day" "enum_site_settings_hours_day" NOT NULL,
  	"opens" varchar NOT NULL,
  	"closes" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_service_areas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"business_name" varchar DEFAULT 'Delightful Restorations' NOT NULL,
  	"tagline" varchar DEFAULT 'Furniture restoration & restored vintage pieces',
  	"logo_id" integer,
  	"site_url" varchar,
  	"footer_copy" varchar DEFAULT 'Restoring, refinishing and rehoming well-made furniture in Saint Paul, Minnesota.',
  	"owner_name" varchar,
  	"email" varchar,
  	"phone" varchar,
  	"texting_welcome" boolean DEFAULT false,
  	"response_time" varchar,
  	"hours_note" varchar DEFAULT 'By appointment',
  	"city" varchar DEFAULT 'Saint Paul' NOT NULL,
  	"state" varchar DEFAULT 'MN' NOT NULL,
  	"region_name" varchar DEFAULT 'the Twin Cities',
  	"pickup_delivery_info" varchar DEFAULT 'Pickup in Saint Paul. Local delivery may be possible — just ask.',
  	"show_address" boolean DEFAULT false,
  	"address_street" varchar,
  	"address_postal_code" varchar,
  	"instagram_url" varchar,
  	"facebook_url" varchar,
  	"marketplace_profile_url" varchar,
  	"google_business_url" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "seo_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"home_title" varchar DEFAULT 'Furniture Restoration & Refinishing in Saint Paul, MN',
  	"home_description" varchar DEFAULT 'Hand-restored vintage furniture and furniture refinishing in Saint Paul, Minnesota. Browse restored pieces or send photos of your own for a quote.',
  	"default_social_image_id" integer,
  	"google_verification" varchar,
  	"no_index" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "quote_requests" ADD CONSTRAINT "quote_requests_piece_id_pieces_id_fk" FOREIGN KEY ("piece_id") REFERENCES "public"."pieces"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "quote_requests_rels" ADD CONSTRAINT "quote_requests_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."quote_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "quote_requests_rels" ADD CONSTRAINT "quote_requests_rels_quote_photos_fk" FOREIGN KEY ("quote_photos_id") REFERENCES "public"."quote_photos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pieces" ADD CONSTRAINT "pieces_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pieces" ADD CONSTRAINT "pieces_before_image_id_media_id_fk" FOREIGN KEY ("before_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pieces" ADD CONSTRAINT "pieces_seo_social_image_id_media_id_fk" FOREIGN KEY ("seo_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pieces_rels" ADD CONSTRAINT "pieces_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pieces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pieces_rels" ADD CONSTRAINT "pieces_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pieces_v" ADD CONSTRAINT "_pieces_v_parent_id_pieces_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pieces"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pieces_v" ADD CONSTRAINT "_pieces_v_version_featured_image_id_media_id_fk" FOREIGN KEY ("version_featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pieces_v" ADD CONSTRAINT "_pieces_v_version_before_image_id_media_id_fk" FOREIGN KEY ("version_before_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pieces_v" ADD CONSTRAINT "_pieces_v_version_seo_social_image_id_media_id_fk" FOREIGN KEY ("version_seo_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pieces_v_rels" ADD CONSTRAINT "_pieces_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pieces_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pieces_v_rels" ADD CONSTRAINT "_pieces_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_related_piece_id_pieces_id_fk" FOREIGN KEY ("related_piece_id") REFERENCES "public"."pieces"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects" ADD CONSTRAINT "projects_seo_social_image_id_media_id_fk" FOREIGN KEY ("seo_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "projects_rels" ADD CONSTRAINT "projects_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_related_piece_id_pieces_id_fk" FOREIGN KEY ("version_related_piece_id") REFERENCES "public"."pieces"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_seo_social_image_id_media_id_fk" FOREIGN KEY ("version_seo_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_rels" ADD CONSTRAINT "_projects_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "services" ADD CONSTRAINT "services_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_project_id_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_quote_requests_fk" FOREIGN KEY ("quote_requests_id") REFERENCES "public"."quote_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_quote_photos_fk" FOREIGN KEY ("quote_photos_id") REFERENCES "public"."quote_photos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pieces_fk" FOREIGN KEY ("pieces_id") REFERENCES "public"."pieces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_projects_fk" FOREIGN KEY ("projects_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_services_fk" FOREIGN KEY ("services_id") REFERENCES "public"."services"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_testimonials_fk" FOREIGN KEY ("testimonials_id") REFERENCES "public"."testimonials"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage_process" ADD CONSTRAINT "homepage_process_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."homepage"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_hero_image_id_media_id_fk" FOREIGN KEY ("hero_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_featured_project_id_projects_id_fk" FOREIGN KEY ("featured_project_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_restore_image_id_media_id_fk" FOREIGN KEY ("restore_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_shop_image_id_media_id_fk" FOREIGN KEY ("shop_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "homepage" ADD CONSTRAINT "homepage_about_image_id_media_id_fk" FOREIGN KEY ("about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_text_trade_audiences" ADD CONSTRAINT "page_text_trade_audiences_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."page_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "page_text" ADD CONSTRAINT "page_text_restoration_image_id_media_id_fk" FOREIGN KEY ("restoration_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "page_text" ADD CONSTRAINT "page_text_about_image_id_media_id_fk" FOREIGN KEY ("about_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_hours" ADD CONSTRAINT "site_settings_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_service_areas" ADD CONSTRAINT "site_settings_service_areas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "seo_settings" ADD CONSTRAINT "seo_settings_default_social_image_id_media_id_fk" FOREIGN KEY ("default_social_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "quote_requests_piece_idx" ON "quote_requests" USING btree ("piece_id");
  CREATE INDEX "quote_requests_ip_hash_idx" ON "quote_requests" USING btree ("ip_hash");
  CREATE INDEX "quote_requests_updated_at_idx" ON "quote_requests" USING btree ("updated_at");
  CREATE INDEX "quote_requests_created_at_idx" ON "quote_requests" USING btree ("created_at");
  CREATE INDEX "quote_requests_rels_order_idx" ON "quote_requests_rels" USING btree ("order");
  CREATE INDEX "quote_requests_rels_parent_idx" ON "quote_requests_rels" USING btree ("parent_id");
  CREATE INDEX "quote_requests_rels_path_idx" ON "quote_requests_rels" USING btree ("path");
  CREATE INDEX "quote_requests_rels_quote_photos_id_idx" ON "quote_requests_rels" USING btree ("quote_photos_id");
  CREATE INDEX "quote_photos_updated_at_idx" ON "quote_photos" USING btree ("updated_at");
  CREATE INDEX "quote_photos_created_at_idx" ON "quote_photos" USING btree ("created_at");
  CREATE UNIQUE INDEX "quote_photos_filename_idx" ON "quote_photos" USING btree ("filename");
  CREATE INDEX "quote_photos_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "quote_photos" USING btree ("sizes_thumbnail_filename");
  CREATE UNIQUE INDEX "pieces_slug_idx" ON "pieces" USING btree ("slug");
  CREATE INDEX "pieces_featured_image_idx" ON "pieces" USING btree ("featured_image_id");
  CREATE INDEX "pieces_before_image_idx" ON "pieces" USING btree ("before_image_id");
  CREATE INDEX "pieces_seo_seo_social_image_idx" ON "pieces" USING btree ("seo_social_image_id");
  CREATE INDEX "pieces_updated_at_idx" ON "pieces" USING btree ("updated_at");
  CREATE INDEX "pieces_created_at_idx" ON "pieces" USING btree ("created_at");
  CREATE INDEX "pieces__status_idx" ON "pieces" USING btree ("_status");
  CREATE INDEX "pieces_rels_order_idx" ON "pieces_rels" USING btree ("order");
  CREATE INDEX "pieces_rels_parent_idx" ON "pieces_rels" USING btree ("parent_id");
  CREATE INDEX "pieces_rels_path_idx" ON "pieces_rels" USING btree ("path");
  CREATE INDEX "pieces_rels_media_id_idx" ON "pieces_rels" USING btree ("media_id");
  CREATE INDEX "_pieces_v_parent_idx" ON "_pieces_v" USING btree ("parent_id");
  CREATE INDEX "_pieces_v_version_version_slug_idx" ON "_pieces_v" USING btree ("version_slug");
  CREATE INDEX "_pieces_v_version_version_featured_image_idx" ON "_pieces_v" USING btree ("version_featured_image_id");
  CREATE INDEX "_pieces_v_version_version_before_image_idx" ON "_pieces_v" USING btree ("version_before_image_id");
  CREATE INDEX "_pieces_v_version_seo_version_seo_social_image_idx" ON "_pieces_v" USING btree ("version_seo_social_image_id");
  CREATE INDEX "_pieces_v_version_version_updated_at_idx" ON "_pieces_v" USING btree ("version_updated_at");
  CREATE INDEX "_pieces_v_version_version_created_at_idx" ON "_pieces_v" USING btree ("version_created_at");
  CREATE INDEX "_pieces_v_version_version__status_idx" ON "_pieces_v" USING btree ("version__status");
  CREATE INDEX "_pieces_v_created_at_idx" ON "_pieces_v" USING btree ("created_at");
  CREATE INDEX "_pieces_v_updated_at_idx" ON "_pieces_v" USING btree ("updated_at");
  CREATE INDEX "_pieces_v_latest_idx" ON "_pieces_v" USING btree ("latest");
  CREATE INDEX "_pieces_v_rels_order_idx" ON "_pieces_v_rels" USING btree ("order");
  CREATE INDEX "_pieces_v_rels_parent_idx" ON "_pieces_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pieces_v_rels_path_idx" ON "_pieces_v_rels" USING btree ("path");
  CREATE INDEX "_pieces_v_rels_media_id_idx" ON "_pieces_v_rels" USING btree ("media_id");
  CREATE UNIQUE INDEX "projects_slug_idx" ON "projects" USING btree ("slug");
  CREATE INDEX "projects_related_piece_idx" ON "projects" USING btree ("related_piece_id");
  CREATE INDEX "projects_seo_seo_social_image_idx" ON "projects" USING btree ("seo_social_image_id");
  CREATE INDEX "projects_updated_at_idx" ON "projects" USING btree ("updated_at");
  CREATE INDEX "projects_created_at_idx" ON "projects" USING btree ("created_at");
  CREATE INDEX "projects__status_idx" ON "projects" USING btree ("_status");
  CREATE INDEX "projects_rels_order_idx" ON "projects_rels" USING btree ("order");
  CREATE INDEX "projects_rels_parent_idx" ON "projects_rels" USING btree ("parent_id");
  CREATE INDEX "projects_rels_path_idx" ON "projects_rels" USING btree ("path");
  CREATE INDEX "projects_rels_media_id_idx" ON "projects_rels" USING btree ("media_id");
  CREATE INDEX "_projects_v_parent_idx" ON "_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v" USING btree ("version_slug");
  CREATE INDEX "_projects_v_version_version_related_piece_idx" ON "_projects_v" USING btree ("version_related_piece_id");
  CREATE INDEX "_projects_v_version_seo_version_seo_social_image_idx" ON "_projects_v" USING btree ("version_seo_social_image_id");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_latest_idx" ON "_projects_v" USING btree ("latest");
  CREATE INDEX "_projects_v_rels_order_idx" ON "_projects_v_rels" USING btree ("order");
  CREATE INDEX "_projects_v_rels_parent_idx" ON "_projects_v_rels" USING btree ("parent_id");
  CREATE INDEX "_projects_v_rels_path_idx" ON "_projects_v_rels" USING btree ("path");
  CREATE INDEX "_projects_v_rels_media_id_idx" ON "_projects_v_rels" USING btree ("media_id");
  CREATE INDEX "services_image_idx" ON "services" USING btree ("image_id");
  CREATE INDEX "services_updated_at_idx" ON "services" USING btree ("updated_at");
  CREATE INDEX "services_created_at_idx" ON "services" USING btree ("created_at");
  CREATE INDEX "testimonials_project_idx" ON "testimonials" USING btree ("project_id");
  CREATE INDEX "testimonials_updated_at_idx" ON "testimonials" USING btree ("updated_at");
  CREATE INDEX "testimonials_created_at_idx" ON "testimonials" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_medium_sizes_medium_filename_idx" ON "media" USING btree ("sizes_medium_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "media" USING btree ("sizes_og_filename");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_quote_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("quote_requests_id");
  CREATE INDEX "payload_locked_documents_rels_quote_photos_id_idx" ON "payload_locked_documents_rels" USING btree ("quote_photos_id");
  CREATE INDEX "payload_locked_documents_rels_pieces_id_idx" ON "payload_locked_documents_rels" USING btree ("pieces_id");
  CREATE INDEX "payload_locked_documents_rels_projects_id_idx" ON "payload_locked_documents_rels" USING btree ("projects_id");
  CREATE INDEX "payload_locked_documents_rels_services_id_idx" ON "payload_locked_documents_rels" USING btree ("services_id");
  CREATE INDEX "payload_locked_documents_rels_testimonials_id_idx" ON "payload_locked_documents_rels" USING btree ("testimonials_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "homepage_process_order_idx" ON "homepage_process" USING btree ("_order");
  CREATE INDEX "homepage_process_parent_id_idx" ON "homepage_process" USING btree ("_parent_id");
  CREATE INDEX "homepage_hero_image_idx" ON "homepage" USING btree ("hero_image_id");
  CREATE INDEX "homepage_featured_project_idx" ON "homepage" USING btree ("featured_project_id");
  CREATE INDEX "homepage_restore_image_idx" ON "homepage" USING btree ("restore_image_id");
  CREATE INDEX "homepage_shop_image_idx" ON "homepage" USING btree ("shop_image_id");
  CREATE INDEX "homepage_about_image_idx" ON "homepage" USING btree ("about_image_id");
  CREATE INDEX "page_text_trade_audiences_order_idx" ON "page_text_trade_audiences" USING btree ("_order");
  CREATE INDEX "page_text_trade_audiences_parent_id_idx" ON "page_text_trade_audiences" USING btree ("_parent_id");
  CREATE INDEX "page_text_restoration_image_idx" ON "page_text" USING btree ("restoration_image_id");
  CREATE INDEX "page_text_about_image_idx" ON "page_text" USING btree ("about_image_id");
  CREATE INDEX "site_settings_hours_order_idx" ON "site_settings_hours" USING btree ("_order");
  CREATE INDEX "site_settings_hours_parent_id_idx" ON "site_settings_hours" USING btree ("_parent_id");
  CREATE INDEX "site_settings_service_areas_order_idx" ON "site_settings_service_areas" USING btree ("_order");
  CREATE INDEX "site_settings_service_areas_parent_id_idx" ON "site_settings_service_areas" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "seo_settings_default_social_image_idx" ON "seo_settings" USING btree ("default_social_image_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "quote_requests" CASCADE;
  DROP TABLE "quote_requests_rels" CASCADE;
  DROP TABLE "quote_photos" CASCADE;
  DROP TABLE "pieces" CASCADE;
  DROP TABLE "pieces_rels" CASCADE;
  DROP TABLE "_pieces_v" CASCADE;
  DROP TABLE "_pieces_v_rels" CASCADE;
  DROP TABLE "projects" CASCADE;
  DROP TABLE "projects_rels" CASCADE;
  DROP TABLE "_projects_v" CASCADE;
  DROP TABLE "_projects_v_rels" CASCADE;
  DROP TABLE "services" CASCADE;
  DROP TABLE "testimonials" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "homepage_process" CASCADE;
  DROP TABLE "homepage" CASCADE;
  DROP TABLE "page_text_trade_audiences" CASCADE;
  DROP TABLE "page_text" CASCADE;
  DROP TABLE "site_settings_hours" CASCADE;
  DROP TABLE "site_settings_service_areas" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "seo_settings" CASCADE;
  DROP TYPE "public"."enum_quote_requests_status";
  DROP TYPE "public"."enum_quote_requests_inquiry_type";
  DROP TYPE "public"."enum_quote_requests_preferred_contact";
  DROP TYPE "public"."enum_quote_requests_furniture_type";
  DROP TYPE "public"."enum_quote_requests_pickup_delivery";
  DROP TYPE "public"."enum_quote_requests_referral_source";
  DROP TYPE "public"."enum_pieces_sale_status";
  DROP TYPE "public"."enum_pieces_furniture_type";
  DROP TYPE "public"."enum_pieces_dimensions_unit";
  DROP TYPE "public"."enum_pieces_status";
  DROP TYPE "public"."enum__pieces_v_version_furniture_type";
  DROP TYPE "public"."enum__pieces_v_version_dimensions_unit";
  DROP TYPE "public"."enum__pieces_v_version_status";
  DROP TYPE "public"."enum_projects_furniture_type";
  DROP TYPE "public"."enum_projects_status";
  DROP TYPE "public"."enum__projects_v_version_furniture_type";
  DROP TYPE "public"."enum__projects_v_version_status";
  DROP TYPE "public"."enum_site_settings_hours_day";`)
}
