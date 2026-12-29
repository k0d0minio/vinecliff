// Unit tests for the booking domain logic (dates, pricing, availability).
// Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  addDays,
  addMonths,
  diffDays,
  isValidISODate,
  rangesOverlap,
} from "../lib/booking/dates";
import { computeQuote, formatMoney } from "../lib/booking/pricing";
import {
  blockedRanges,
  bookingWindow,
  isDateBlocked,
  validateRequest,
  type BlackoutBlock,
  type BookingBlock,
  type SpaceRules,
} from "../lib/booking/availability";

describe("dates", () => {
  it("validates ISO dates including impossible calendar days", () => {
    assert.equal(isValidISODate("2026-06-05"), true);
    assert.equal(isValidISODate("2026-02-31"), false);
    assert.equal(isValidISODate("2026-6-5"), false);
    assert.equal(isValidISODate("nonsense"), false);
  });

  it("adds days across month and year boundaries", () => {
    assert.equal(addDays("2026-12-30", 3), "2027-01-02");
    assert.equal(addDays("2026-03-01", -1), "2026-02-28");
  });

  it("adds months with end-of-month clamping", () => {
    assert.equal(addMonths("2026-01-31", 1), "2026-02-28");
    assert.equal(addMonths("2026-07-15", 18), "2028-01-15");
  });

  it("counts nights as half-open ranges", () => {
    assert.equal(diffDays("2026-06-05", "2026-06-08"), 3);
    assert.equal(diffDays("2026-06-05", "2026-06-05"), 0);
  });

  it("treats back-to-back half-open ranges as non-overlapping", () => {
    assert.equal(rangesOverlap("2026-06-05", "2026-06-08", "2026-06-08", "2026-06-10"), false);
    assert.equal(rangesOverlap("2026-06-05", "2026-06-08", "2026-06-07", "2026-06-10"), true);
    assert.equal(rangesOverlap("2026-06-05", "2026-06-08", "2026-06-01", "2026-06-06"), true);
  });
});

describe("pricing", () => {
  const farmhouse = {
    isEvent: false,
    nightlyRateCents: 45000,
    weeklyRateCents: 275000,
    cleaningFeeCents: 15000,
  };

  it("prices a short stay at the nightly rate plus cleaning", () => {
    const quote = computeQuote(farmhouse, "2026-06-05", "2026-06-08");
    assert.equal(quote.nights, 3);
    assert.equal(quote.totalCents, 3 * 45000 + 15000);
    assert.equal(quote.lines.length, 2);
    assert.match(quote.lines[0].label, /3 nights × \$450/);
  });

  it("applies the weekly rate per full week with nightly remainder", () => {
    const quote = computeQuote(farmhouse, "2026-06-01", "2026-06-11");
    assert.equal(quote.nights, 10);
    assert.equal(quote.totalCents, 275000 + 3 * 45000 + 15000);
    assert.match(quote.lines[0].label, /1 week × \$2,750/);
    assert.match(quote.lines[1].label, /3 nights/);
  });

  const oliphant = {
    isEvent: false,
    nightlyRateCents: 15000,
    weeklyRateCents: null,
    cleaningFeeCents: 15000,
    summerRateCents: 19500,
    summerStart: "05-01",
    summerEnd: "10-31",
    weeklyDiscountPct: 5,
    monthlyDiscountPct: 30,
    petFeeCents: 10000,
  };

  it("prices winter and summer nights at their own rates", () => {
    const winter = computeQuote(oliphant, "2026-02-05", "2026-02-09");
    assert.equal(winter.totalCents, 4 * 15000 + 15000);
    assert.match(winter.lines[0].label, /4 nights × \$150/);
    const summer = computeQuote(oliphant, "2026-07-05", "2026-07-09");
    assert.equal(summer.totalCents, 4 * 19500 + 15000);
  });

  it("splits a stay that crosses the season change", () => {
    const quote = computeQuote(oliphant, "2026-04-29", "2026-05-03");
    assert.equal(quote.totalCents, 2 * 15000 + 2 * 19500 + 15000);
    assert.equal(quote.lines.length, 3);
  });

  it("takes 5% off per full week and adds the pet fee only when asked", () => {
    const quote = computeQuote(oliphant, "2026-07-01", "2026-07-11", { pet: true });
    const nightly = 10 * 19500;
    assert.equal(quote.totalCents, nightly - Math.round((7 * 19500 * 5) / 100) + 15000 + 10000);
    const noPet = computeQuote(oliphant, "2026-07-01", "2026-07-11");
    assert.equal(noPet.totalCents, quote.totalCents - 10000);
  });

  it("takes 30% off a stay of a month or more where the space has it, not for Harris House", () => {
    const quote = computeQuote(oliphant, "2026-01-01", "2026-02-01");
    assert.equal(quote.totalCents, 31 * 15000 + 15000 - Math.round((31 * 15000 * 30) / 100));
    const short = computeQuote(oliphant, "2026-01-01", "2026-01-29");
    assert.equal(short.totalCents, 28 * 15000 - Math.round((28 * 15000 * 5) / 100) + 15000);
    const harris = { ...oliphant, monthlyDiscountPct: null, nightlyRateCents: 18000, summerRateCents: 25000 };
    const h = computeQuote(harris, "2026-01-01", "2026-02-01");
    assert.equal(h.totalCents, 31 * 18000 - Math.round((28 * 18000 * 5) / 100) + 15000);
  });

  it("speaks in days for event spaces and skips absent fees", () => {
    const barn = {
      isEvent: true,
      nightlyRateCents: 250000,
      weeklyRateCents: null,
      cleaningFeeCents: 0,
    };
    const quote = computeQuote(barn, "2026-09-04", "2026-09-05");
    assert.equal(quote.nights, 1);
    assert.equal(quote.totalCents, 250000);
    assert.equal(quote.lines.length, 1);
    assert.match(quote.lines[0].label, /1 day × \$2,500/);
  });

  it("formats money without cents when whole", () => {
    assert.equal(formatMoney(275000), "$2,750");
    assert.equal(formatMoney(123456), "$1,234.56");
  });
});

const farmhouseRules: SpaceRules = {
  id: "farmhouse-id",
  isEvent: false,
  blocksEstate: false,
  minNights: 2,
  maxGuests: 10,
  bufferDays: 1,
  minLeadDays: 2,
  maxHorizonMonths: 18,
};

const barnRules: SpaceRules = {
  ...farmhouseRules,
  id: "barn-id",
  isEvent: true,
  blocksEstate: true,
  minNights: 1,
  maxGuests: 150,
  minLeadDays: 14,
};

describe("availability", () => {
  const farmhouseBooking: BookingBlock = {
    spaceId: "farmhouse-id",
    startDate: "2026-06-05",
    endDate: "2026-06-08",
    blocksEstate: false,
  };
  const wedding: BookingBlock = {
    spaceId: "barn-id",
    startDate: "2026-07-10",
    endDate: "2026-07-12",
    blocksEstate: true,
  };

  it("pads same-space bookings with the turnover buffer", () => {
    const ranges = blockedRanges(farmhouseRules, [farmhouseBooking], []);
    assert.deepEqual(ranges, [{ startDate: "2026-06-04", endDate: "2026-06-09" }]);
  });

  it("blocks every space during estate-blocking bookings, unbuffered", () => {
    const ranges = blockedRanges(farmhouseRules, [wedding], []);
    assert.deepEqual(ranges, [{ startDate: "2026-07-10", endDate: "2026-07-12" }]);
  });

  it("blocks estate-wide spaces whenever anything is booked", () => {
    const ranges = blockedRanges(barnRules, [farmhouseBooking], []);
    assert.deepEqual(ranges, [{ startDate: "2026-06-05", endDate: "2026-06-08" }]);
  });

  it("ignores unrelated bookings for independent spaces", () => {
    const carriage: BookingBlock = { ...farmhouseBooking, spaceId: "carriage-id" };
    assert.deepEqual(blockedRanges(farmhouseRules, [carriage], []), []);
  });

  it("applies blackouts to their space, estate-wide when spaceId is null", () => {
    const own: BlackoutBlock = { spaceId: "farmhouse-id", startDate: "2026-08-01", endDate: "2026-08-05" };
    const estateWide: BlackoutBlock = { spaceId: null, startDate: "2026-11-01", endDate: "2027-04-01" };
    const other: BlackoutBlock = { spaceId: "carriage-id", startDate: "2026-09-01", endDate: "2026-09-03" };
    const ranges = blockedRanges(farmhouseRules, [], [own, estateWide, other]);
    assert.equal(ranges.length, 2);
    // ...but an estate-wide space is blocked by any building's blackout.
    assert.equal(blockedRanges(barnRules, [], [other]).length, 1);
  });

  it("computes the bookable window from lead time and horizon", () => {
    const window = bookingWindow(farmhouseRules, "2026-07-15");
    assert.equal(window.firstStart, "2026-07-17");
    assert.equal(window.lastEnd, "2028-01-15");
  });

  it("flags blocked days for calendars", () => {
    const ranges = blockedRanges(farmhouseRules, [farmhouseBooking], []);
    assert.equal(isDateBlocked("2026-06-04", ranges), true); // buffer day
    assert.equal(isDateBlocked("2026-06-09", ranges), false);
  });
});

describe("availability of the two farmhouse sides", () => {
  const sideOne: SpaceRules = { ...farmhouseRules, id: "side-one-id" };
  const sideTwo: SpaceRules = { ...farmhouseRules, id: "side-two-id" };
  const carriageRules: SpaceRules = { ...farmhouseRules, id: "carriage-id" };
  const estateRules: SpaceRules = { ...barnRules, id: "estate-id" };

  const sideOneBooking: BookingBlock = {
    spaceId: "side-one-id",
    startDate: "2026-06-05",
    endDate: "2026-06-08",
    blocksEstate: false,
  };

  it("blocks both sides during a whole-estate hire or a barn wedding", () => {
    const estateHire: BookingBlock = {
      spaceId: "estate-id",
      startDate: "2026-07-10",
      endDate: "2026-07-12",
      blocksEstate: true,
    };
    const wedding: BookingBlock = { ...estateHire, spaceId: "barn-id" };
    for (const booking of [estateHire, wedding]) {
      assert.equal(blockedRanges(sideOne, [booking], []).length, 1);
      assert.equal(blockedRanges(sideTwo, [booking], []).length, 1);
    }
  });

  it("blocks neither side for a barn booking without blocksEstate", () => {
    const barnEvent: BookingBlock = {
      spaceId: "barn-id",
      startDate: "2026-07-10",
      endDate: "2026-07-12",
      blocksEstate: false,
    };
    assert.deepEqual(blockedRanges(sideOne, [barnEvent], []), []);
    assert.deepEqual(blockedRanges(sideTwo, [barnEvent], []), []);
  });

  it("blocks side one, the estate and the barn for a side-one booking", () => {
    assert.equal(blockedRanges(sideOne, [sideOneBooking], []).length, 1);
    assert.equal(blockedRanges(estateRules, [sideOneBooking], []).length, 1);
    assert.equal(blockedRanges(barnRules, [sideOneBooking], []).length, 1);
  });

  it("leaves side two and the carriage house open during a side-one booking", () => {
    assert.deepEqual(blockedRanges(sideTwo, [sideOneBooking], []), []);
    assert.deepEqual(blockedRanges(carriageRules, [sideOneBooking], []), []);
  });

  it("leaves side two open during a blackout of side one", () => {
    const sideOneBlackout: BlackoutBlock = {
      spaceId: "side-one-id",
      startDate: "2026-08-01",
      endDate: "2026-08-05",
    };
    assert.equal(blockedRanges(sideOne, [], [sideOneBlackout]).length, 1);
    assert.deepEqual(blockedRanges(sideTwo, [], [sideOneBlackout]), []);
  });
});

describe("the stays' booking rules", () => {
  const stay: SpaceRules = {
    ...farmhouseRules,
    minNights: 4,
    bufferDays: 0,
    minLeadDays: 2,
    maxHorizonMonths: 12,
  };

  it("lets a back-to-back stay and a late request for free dates through", () => {
    const booking: BookingBlock = {
      spaceId: "farmhouse-id",
      startDate: "2026-08-10",
      endDate: "2026-08-14",
      blocksEstate: false,
    };
    assert.deepEqual(blockedRanges(stay, [booking], []), [
      { startDate: "2026-08-10", endDate: "2026-08-14" },
    ]);
    const late = validateRequest({
      space: stay,
      today: "2026-07-15",
      bookings: [booking],
      blackouts: [],
      partySize: 4,
      startDate: "2026-07-18",
      endDate: "2026-07-22",
    });
    assert.deepEqual(late, { ok: true });
  });

  it("looks 12 months ahead", () => {
    assert.equal(bookingWindow(stay, "2026-07-15").lastEnd, "2027-07-15");
  });
});

describe("validateRequest", () => {
  const base = {
    space: farmhouseRules,
    today: "2026-07-15",
    bookings: [] as BookingBlock[],
    blackouts: [] as BlackoutBlock[],
    partySize: 4,
  };

  it("accepts a clean request", () => {
    const result = validateRequest({ ...base, startDate: "2026-08-10", endDate: "2026-08-14" });
    assert.deepEqual(result, { ok: true });
  });

  it("rejects inverted and too-short stays", () => {
    assert.equal(
      validateRequest({ ...base, startDate: "2026-08-14", endDate: "2026-08-10" }).ok,
      false
    );
    const short = validateRequest({ ...base, startDate: "2026-08-10", endDate: "2026-08-11" });
    assert.equal(short.ok, false);
    assert.match((short as { error: string }).error, /2-night minimum/);
  });

  it("rejects oversized parties", () => {
    const result = validateRequest({
      ...base,
      partySize: 12,
      startDate: "2026-08-10",
      endDate: "2026-08-14",
    });
    assert.equal(result.ok, false);
    assert.match((result as { error: string }).error, /up to 10 guests/);
  });

  it("enforces lead time and horizon", () => {
    assert.equal(
      validateRequest({ ...base, startDate: "2026-07-16", endDate: "2026-07-20" }).ok,
      false
    );
    assert.equal(
      validateRequest({ ...base, startDate: "2028-01-10", endDate: "2028-01-20" }).ok,
      false
    );
  });

  it("rejects conflicts including the turnover buffer, allows the day after", () => {
    const bookings = [
      {
        spaceId: "farmhouse-id",
        startDate: "2026-08-05",
        endDate: "2026-08-08",
        blocksEstate: false,
      },
    ];
    // 2026-08-08 is checkout day but the 1-day buffer keeps it blocked.
    assert.equal(
      validateRequest({ ...base, bookings, startDate: "2026-08-08", endDate: "2026-08-11" }).ok,
      false
    );
    assert.equal(
      validateRequest({ ...base, bookings, startDate: "2026-08-09", endDate: "2026-08-12" }).ok,
      true
    );
  });
});
