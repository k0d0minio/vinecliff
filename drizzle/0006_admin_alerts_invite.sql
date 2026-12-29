ALTER TABLE "users" ADD COLUMN "alert_email" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "alerts_on" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "invite_token_hash" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "invite_expires_at" timestamp with time zone;
