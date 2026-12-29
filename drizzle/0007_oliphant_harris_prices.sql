-- Billy's names, prices, fees and house rules for the three stays.
--
-- New columns carry the summer rate and season, the weekly and monthly
-- percentages and the pet fee. Rows are updated by slug, so each space keeps
-- its id, bookings, blackouts and iCal token. Barn and estate are untouched.
--
-- Idempotent: columns are added only when missing, and every other step sets
-- fixed values, so a second run changes nothing and adds no rows.

ALTER TABLE "spaces" ADD COLUMN IF NOT EXISTS "summer_rate_cents" integer;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN IF NOT EXISTS "summer_start" text DEFAULT '05-01' NOT NULL;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN IF NOT EXISTS "summer_end" text DEFAULT '10-31' NOT NULL;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN IF NOT EXISTS "weekly_discount_pct" integer;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN IF NOT EXISTS "monthly_discount_pct" integer;--> statement-breakpoint
ALTER TABLE "spaces" ADD COLUMN IF NOT EXISTS "pet_fee_cents" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
UPDATE "spaces" SET
  "name" = 'Oliphant House',
  "blurb" = 'One side of the stately Greek Revival main house: three bedrooms, sleeping five, with the porch, the lawns and views out toward the lake.',
  "description" = E'Oliphant House is one side of the main house, a stately Greek Revival home that has watched over these vineyards since the 1850s. It has three bedrooms (one queen, one full and one twin) and sleeps five, with a full country kitchen and the wraparound porch above the vines.\n\nMornings start with coffee on the porch; evenings end around the fire pit under a Lake Erie sunset. It is open all year.',
  "features" = ARRAY['Sleeps 5', '3 bedrooms: one queen, one full, one twin', 'Open all year', 'Wraparound porch', 'Full country kitchen', 'Fire pit & lawn games'],
  "max_guests" = 5,
  "nightly_rate_cents" = 15000,
  "summer_rate_cents" = 19500,
  "weekly_rate_cents" = NULL,
  "weekly_discount_pct" = 5,
  "monthly_discount_pct" = 30,
  "cleaning_fee_cents" = 15000,
  "pet_fee_cents" = 10000,
  "min_nights" = 4,
  "buffer_days" = 0,
  "max_horizon_months" = 12
WHERE "slug" = 'farmhouse-side-one';
--> statement-breakpoint
UPDATE "spaces" SET
  "name" = 'Harris House',
  "blurb" = 'The other side of the stately Greek Revival main house: four bedrooms, sleeping eight, with the porch, the lawns and views out toward the lake.',
  "description" = E'Harris House is the other side of the main house, a stately Greek Revival home that has watched over these vineyards since the 1850s. It has four bedrooms (one king, two full and two twins) and sleeps eight, with a full country kitchen and the wraparound porch above the vines.\n\nMornings start with coffee on the porch; evenings end around the fire pit under a Lake Erie sunset.',
  "features" = ARRAY['Sleeps 8', '4 bedrooms: one king, two full, two twins', 'Wraparound porch', 'Full country kitchen', 'Fire pit & lawn games'],
  "max_guests" = 8,
  "nightly_rate_cents" = 18000,
  "summer_rate_cents" = 25000,
  "weekly_rate_cents" = NULL,
  "weekly_discount_pct" = 5,
  "monthly_discount_pct" = NULL,
  "cleaning_fee_cents" = 17500,
  "pet_fee_cents" = 10000,
  "buffer_days" = 0,
  "max_horizon_months" = 12
WHERE "slug" = 'farmhouse-side-two';
--> statement-breakpoint
UPDATE "spaces" SET
  "features" = ARRAY['Sleeps 7', '3 bedrooms: one queen, two twins, a pull-out couch', 'Open all year', 'Private porch', 'Wooded setting', 'Steps from the cliffs'],
  "max_guests" = 7,
  "weekly_rate_cents" = NULL,
  "cleaning_fee_cents" = 15000,
  "pet_fee_cents" = 10000,
  "min_nights" = 4,
  "buffer_days" = 0,
  "max_horizon_months" = 12
WHERE "slug" = 'carriage-house';
--> statement-breakpoint
INSERT INTO "settings" ("key", "value") VALUES (
  'cancellation_policy',
  'Cancelled less than one week before arrival: 100% charged. Less than three weeks before: 50% charged. A $1500 deposit is taken for stays of more than a week.'
)
ON CONFLICT ("key") DO UPDATE SET "value" = EXCLUDED."value", "updated_at" = now();
