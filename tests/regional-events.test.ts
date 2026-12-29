// Tests for the Around us partners and regional events rules.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkEvent, checkPartner, isUpcoming } from "../lib/regional";

describe("upcoming events", () => {
  it("hides an event that ended yesterday and shows one ending today", () => {
    assert.equal(isUpcoming({ startDate: "2027-05-01", endDate: "2027-05-09" }, "2027-05-10"), false);
    assert.equal(isUpcoming({ startDate: "2027-05-01", endDate: "2027-05-10" }, "2027-05-10"), true);
  });

  it("counts no end date as ending on the start date", () => {
    assert.equal(isUpcoming({ startDate: "2027-05-09", endDate: null }, "2027-05-10"), false);
    assert.equal(isUpcoming({ startDate: "2027-05-10", endDate: null }, "2027-05-10"), true);
  });
});

describe("web addresses", () => {
  const partner = { name: "Winery", line: "", link: "https://example.com", picture: "" };

  it("refuses a partner link or picture that is not http(s)", () => {
    for (const bad of ["javascript:alert(1)", "ftp://example.com", "example.com", "data:text/html,x"]) {
      assert.equal(checkPartner({ ...partner, link: bad }).ok, false);
      assert.equal(checkPartner({ ...partner, picture: bad }).ok, false);
    }
    assert.equal(checkPartner({ ...partner, picture: "http://example.com/a.jpg" }).ok, true);
  });

  it("refuses an event link that is not http(s)", () => {
    const event = { title: "Fair", startDate: "2027-05-01", endDate: "", place: "", link: "javascript:alert(1)" };
    assert.equal(checkEvent(event).ok, false);
    assert.equal(checkEvent({ ...event, link: "https://example.com" }).ok, true);
  });
});

describe("event dates", () => {
  const event = { title: "Fair", startDate: "2027-05-10", endDate: "2027-05-09", place: "", link: "" };

  it("refuses an end date before the start date, in plain words", () => {
    const result = checkEvent(event);
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /before the start/);
  });

  it("accepts an end on the start date or none", () => {
    assert.equal(checkEvent({ ...event, endDate: "2027-05-10" }).ok, true);
    assert.equal(checkEvent({ ...event, endDate: "" }).ok, true);
  });
});
