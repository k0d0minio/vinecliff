// Tests for the per-space "Approve by hand" switch (column and migration).
// Run with: npm test
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { spaces } from "../lib/db/schema";

describe("spaces.approveByHand", () => {
  it("is not null and defaults to false", () => {
    assert.equal(spaces.approveByHand.name, "approve_by_hand");
    assert.equal(spaces.approveByHand.notNull, true);
    assert.equal(spaces.approveByHand.default, false);
  });

  it("is switched on by the 0004 migration only for barn and estate", () => {
    const sql = readFileSync(
      join(process.cwd(), "drizzle", "0004_space_approve_by_hand.sql"),
      "utf8"
    );
    assert.match(sql, /ADD COLUMN "approve_by_hand" boolean DEFAULT false NOT NULL/);
    assert.match(sql, /SET "approve_by_hand" = true WHERE "slug" IN \('barn', 'estate'\)/);
    assert.doesNotMatch(sql, /farmhouse/);
    assert.doesNotMatch(sql, /carriage-house/);
  });
});
