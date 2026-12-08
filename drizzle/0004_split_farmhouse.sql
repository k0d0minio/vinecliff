-- Split the farmhouse into its two rental units.
--
-- The `farmhouse` row becomes side one and keeps its id, so its bookings,
-- enquiries, blackouts, rates, rules and iCal token stay on side one. Side two
-- is a copy of the farmhouse with a new id and its own iCal token. Each
-- farmhouse blackout is copied to side two, and each approved farmhouse
-- booking that has not ended closes side two over the same dates with a
-- blackout. Pending requests stay on side one and block nothing.
--
-- Idempotent: every step needs the `farmhouse` slug, which the last step
-- renames, and the inserts skip rows that already exist.

INSERT INTO "spaces" (
  "slug", "name", "kind", "age", "blurb", "description", "image", "features",
  "is_event", "blocks_estate",
  "nightly_rate_cents", "weekly_rate_cents", "cleaning_fee_cents",
  "min_nights", "max_guests", "buffer_days", "min_lead_days", "max_horizon_months",
  "sort_order"
)
SELECT
  'farmhouse-side-two', 'Main house, Side two', "kind", "age", "blurb", "description", "image", "features",
  "is_event", "blocks_estate",
  "nightly_rate_cents", "weekly_rate_cents", "cleaning_fee_cents",
  "min_nights", "max_guests", "buffer_days", "min_lead_days", "max_horizon_months",
  2
FROM "spaces"
WHERE "slug" = 'farmhouse'
ON CONFLICT ("slug") DO NOTHING;
--> statement-breakpoint
INSERT INTO "blackouts" ("space_id", "start_date", "end_date", "reason")
SELECT "two"."id", "b"."start_date", "b"."end_date", "b"."reason"
FROM "blackouts" "b"
JOIN "spaces" "f" ON "f"."id" = "b"."space_id" AND "f"."slug" = 'farmhouse'
CROSS JOIN "spaces" "two"
WHERE "two"."slug" = 'farmhouse-side-two'
  AND NOT EXISTS (
    SELECT 1 FROM "blackouts" "x"
    WHERE "x"."space_id" = "two"."id"
      AND "x"."start_date" = "b"."start_date"
      AND "x"."end_date" = "b"."end_date"
      AND "x"."reason" IS NOT DISTINCT FROM "b"."reason"
  );
--> statement-breakpoint
INSERT INTO "blackouts" ("space_id", "start_date", "end_date", "reason")
SELECT "two"."id", "bk"."start_date", "bk"."end_date",
  'Main house booking ' || "bk"."reference" || ' (before the split)'
FROM "bookings" "bk"
JOIN "spaces" "f" ON "f"."id" = "bk"."space_id" AND "f"."slug" = 'farmhouse'
CROSS JOIN "spaces" "two"
WHERE "two"."slug" = 'farmhouse-side-two'
  AND "bk"."status" = 'approved'
  AND "bk"."end_date" > CURRENT_DATE
  AND NOT EXISTS (
    SELECT 1 FROM "blackouts" "x"
    WHERE "x"."space_id" = "two"."id"
      AND "x"."start_date" = "bk"."start_date"
      AND "x"."end_date" = "bk"."end_date"
      AND "x"."reason" = 'Main house booking ' || "bk"."reference" || ' (before the split)'
  );
--> statement-breakpoint
UPDATE "spaces"
SET "sort_order" = CASE "slug"
  WHEN 'carriage-house' THEN 3
  WHEN 'barn' THEN 4
  WHEN 'estate' THEN 5
END
WHERE "slug" IN ('carriage-house', 'barn', 'estate')
  AND EXISTS (SELECT 1 FROM "spaces" WHERE "slug" = 'farmhouse');
--> statement-breakpoint
UPDATE "spaces"
SET "slug" = 'farmhouse-side-one', "name" = 'Main house, Side one', "sort_order" = 1
WHERE "slug" = 'farmhouse';
