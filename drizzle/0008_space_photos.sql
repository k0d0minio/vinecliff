CREATE TABLE IF NOT EXISTS "space_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"space_id" uuid NOT NULL,
	"url" text NOT NULL,
	"alt" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
DO $$ BEGIN
	ALTER TABLE "space_photos" ADD CONSTRAINT "space_photos_space_id_spaces_id_fk" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "space_photos_space_position_idx" ON "space_photos" USING btree ("space_id","position");--> statement-breakpoint
INSERT INTO "space_photos" ("space_id", "url", "alt", "position") SELECT "id", "image", "name", 0 FROM "spaces" WHERE NOT EXISTS (SELECT 1 FROM "space_photos" p WHERE p."space_id" = "spaces"."id");
