// Tests for the Around us partners and regional events rules.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { checkEvent, checkPartner, dateBlock, eventDates, isUpcoming } from "../lib/regional";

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

describe("event date block", () => {
  it("shows the saved date's month and day whatever the server time zone", () => {
    assert.deepEqual(dateBlock("2027-02-07"), { month: "Feb", day: "7" });
    assert.deepEqual(dateBlock("2027-01-01"), { month: "Jan", day: "1" });
    assert.deepEqual(dateBlock("2027-03-01"), { month: "Mar", day: "1" });
  });

  it("joins the dates the way the design does", () => {
    assert.equal(eventDates("2027-01-17", null), "Sun 17 January");
    assert.equal(eventDates("2027-02-06", "2027-02-07"), "Sat 6 – Sun 7 February");
    assert.equal(eventDates("2027-06-26", "2027-07-05"), "Sat 26 June – Mon 5 July");
  });
});
