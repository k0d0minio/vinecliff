// Tests for the heritage topic of the enquiry form: topic values, owner email and migration.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { ownerNewEnquiryEmail } from "../lib/email";
import { toEnquiryTopic } from "../lib/enquiry-topic";
import { enquiries } from "../lib/db/schema";

const enquiry = { name: "Test Visitor", email: "visitor@example.com", message: "A talk for our school group" };

describe("enquiry topic", () => {
  it("keeps general and heritage", () => {
    assert.equal(toEnquiryTopic("heritage"), "heritage");
    assert.equal(toEnquiryTopic("general"), "general");
  });

  it("saves any other value as general", () => {
    for (const value of ["admin", "", "HERITAGE", null, undefined, 3]) {
      assert.equal(toEnquiryTopic(value), "general");
    }
  });

  it("is a not null column that defaults to general", () => {
    assert.equal(enquiries.topic.name, "topic");
    assert.equal(enquiries.topic.notNull, true);
    assert.equal(enquiries.topic.default, "general");
    const sql = readFileSync(join(process.cwd(), "drizzle", "0010_enquiry_topic.sql"), "utf8");
    assert.match(sql, /ADD COLUMN "topic" text DEFAULT 'general' NOT NULL/);
  });
});

describe("owner email for a heritage enquiry", () => {
  it("has the talk or visit subject", () => {
    const mail = ownerNewEnquiryEmail({ ...enquiry, topic: "heritage" });
    assert.equal(mail.subject, "New talk or visit request from Test Visitor");
  });

  it("keeps the general subject", () => {
    assert.equal(ownerNewEnquiryEmail(enquiry).subject, "New enquiry from Test Visitor");
  });
});
