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

// A stand-in for fetch, so for Neon's HTTP endpoint: records every query, answers from `answer`; no database is reached.
type Sent = { query: string; params: unknown[] };
const sent: Sent[] = [];
let answer: (query: string) => { fields: string[]; rows: unknown[][] } = () => ({ fields: [], rows: [] });

async function fakeDatabase() {
  process.env.DATABASE_URL = "postgresql://test:test@test.invalid/test";
  delete process.env.RESEND_API_KEY;
  globalThis.fetch = async (_url: string | URL | Request, init?: RequestInit) => {
    const { query, params } = JSON.parse(String(init?.body)) as Sent;
    sent.push({ query, params });
    const { fields, rows } = answer(query);
    return new Response(
      JSON.stringify({
        command: query.split(" ")[0].toUpperCase(),
        rowCount: rows.length,
        fields: fields.map((name) => ({ name, dataTypeID: 25 })),
        rows,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  };
}

describe("a heritage enquiry", () => {
  it("is saved with topic heritage", async () => {
    await fakeDatabase();
    sent.length = 0;
    answer = () => ({ fields: [], rows: [] });
    const { submitEnquiry } = await import("../app/enquire/actions");
    const form = new FormData();
    form.set("name", enquiry.name);
    form.set("email", enquiry.email);
    form.set("message", enquiry.message);
    form.set("topic", "heritage");
    assert.deepEqual(await submitEnquiry({}, form), { sent: true });
    const insert = sent.find((s) => /^insert into "enquiries"/i.test(s.query));
    assert.ok(insert, "an insert into enquiries");
    const columns = insert.query.match(/\(([^)]*)\) values/i)![1].split(",").map((c) => c.trim());
    const at = columns.indexOf('"topic"');
    assert.notEqual(at, -1, "the insert names the topic column");
    const values = insert.query.match(/values \((.*)\)/i)![1].split(",").map((v) => v.trim());
    const param = values[at].match(/^\$(\d+)$/);
    assert.ok(param, "topic is sent as a parameter");
    assert.equal(insert.params[Number(param[1]) - 1], "heritage");
  });

  it("is marked Heritage in /admin/enquiries", async () => {
    await fakeDatabase();
    const { getTableColumns } = await import("drizzle-orm");
    const columns = Object.keys(getTableColumns(enquiries));
    const row: Record<string, string | null> = {
      id: "00000000-0000-0000-0000-000000000001",
      name: enquiry.name,
      email: enquiry.email,
      phone: null,
      spaceId: null,
      message: enquiry.message,
      topic: "heritage",
      status: "new",
      bookingId: null,
      createdAt: "2026-12-30 12:00:00+00",
      updatedAt: "2026-12-30 12:00:00+00",
    };
    answer = (query) =>
      /from "enquiries"/i.test(query)
        ? { fields: [...columns, "name"], rows: [[...columns.map((c) => row[c] ?? null), null]] }
        : { fields: [], rows: [] };
    // The repo's tsconfig keeps JSX as is (jsx: preserve), so tsx compiles it to React.createElement.
    (globalThis as { React?: unknown }).React = await import("react");
    const { default: EnquiriesPage } = await import("../app/admin/(app)/enquiries/page");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const page = await EnquiriesPage({ searchParams: Promise.resolve({ status: "all" }) });
    const html = renderToStaticMarkup(page);
    assert.match(html, /Test Visitor/);
    assert.match(html, />Heritage</);
  });
});
