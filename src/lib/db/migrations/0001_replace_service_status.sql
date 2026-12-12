CREATE TYPE "public"."service_status" AS ENUM('draft', 'active');--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "status" "service_status" DEFAULT 'draft' NOT NULL;--> statement-breakpoint
UPDATE "services" SET "status" = CASE WHEN "is_active" THEN 'active'::service_status ELSE 'draft'::service_status END;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
CREATE INDEX "services_page_status_idx" ON "services" USING btree ("artist_page_id","status","archived_at");--> statement-breakpoint
ALTER TABLE "services" DROP COLUMN "is_active";