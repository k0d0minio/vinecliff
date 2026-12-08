ALTER TABLE "spaces" ADD COLUMN "approve_by_hand" boolean DEFAULT false NOT NULL;--> statement-breakpoint
UPDATE "spaces" SET "approve_by_hand" = true WHERE "slug" IN ('barn', 'estate');
