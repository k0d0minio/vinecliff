// Tests for the brand in the emails built by lib/email.ts.
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bookingApprovedEmail,
  bookingCancelledEmail,
  bookingDeclinedEmail,
  ownerCancelRequestedEmail,
  ownerNewEnquiryEmail,
  ownerNewRequestEmail,
  ownerRequestWithdrawnEmail,
  requestReceivedEmail,
  siteBaseUrl,
} from "../lib/email";

const booking = {
  reference: "VC-1",
  spaceName: "The Cottage",
  isEvent: false,
  startDate: "2027-05-01",
  endDate: "2027-05-04",
  partySize: 2,
  guestFirstName: "Ana",
  manageToken: "tok",
  guestFullName: "Ana Silva",
  guestEmail: "ana@example.com",
};

const emails: Record<string, { html: string }> = {
  requestReceivedEmail: requestReceivedEmail(booking),
  bookingApprovedEmail: bookingApprovedEmail(booking),
  bookingDeclinedEmail: bookingDeclinedEmail(booking),
  bookingCancelledEmail: bookingCancelledEmail(booking),
  ownerNewRequestEmail: ownerNewRequestEmail(booking),
  ownerRequestWithdrawnEmail: ownerRequestWithdrawnEmail(booking),
  ownerCancelRequestedEmail: ownerCancelRequestedEmail(booking),
  ownerNewEnquiryEmail: ownerNewEnquiryEmail({
    name: "Ana",
    email: "ana@example.com",
    message: "Hello",
  }),
};

const oldValues = [
  "#294032", "#1a2a20", "#f7f2e7", "#fbf8f0", "#23271d", "#3c4235",
  "#8a8472", "#c8812f", "#e4dcc9", "#dda657", "Georgia", "Times New Roman",
];

describe("email brand", () => {
  for (const [name, { html }] of Object.entries(emails)) {
    it(`${name} shows the logo with name and fixed size`, () => {
      const img = html.match(/<img [^>]*>/)?.[0] ?? "";
      assert.ok(img.includes(`src="${siteBaseUrl()}/brand/vinecliff-logo.png"`));
      assert.ok(img.includes('alt="Vine Cliff"'));
      assert.match(img, /width="\d+"/);
      assert.match(img, /height="\d+"/);
      assert.ok(html.indexOf("<img ") < html.indexOf("<h1"));
    });
    it(`${name} uses blue and system sans, no old palette`, () => {
      assert.ok(html.includes("#14467C"));
      assert.ok(html.includes("-apple-system"));
      for (const old of oldValues) {
        assert.ok(!html.toLowerCase().includes(old.toLowerCase()), old);
      }
    });
  }
  it("lib/email.ts source holds no old palette value", async () => {
    const { readFile } = await import("node:fs/promises");
    const src = (await readFile("lib/email.ts", "utf8")).toLowerCase();
    for (const old of oldValues) assert.ok(!src.includes(old.toLowerCase()), old);
  });
});
