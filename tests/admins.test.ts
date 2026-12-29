// Unit tests for adding and removing admins and the invite link rules.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  INVITE_LIFETIME_MS,
  alertRecipients,
  checkRemoveAdmin,
  createInvite,
  inviteIsValid,
  setInvitePassword,
  validateNewAdmin,
} from "../lib/auth/admins";
import { changePassword } from "../lib/auth/change-password";
import { hashPassword, verifyPassword } from "../lib/auth/password";
import { createSessionToken, verifyAccountSession } from "../lib/auth/session";

const SECRET = "test-secret";
const person = { firstName: "Test", lastName: "Second", email: "Second@Example.com" };

describe("adding an admin", () => {
  it("refuses an email already in users, whatever its case", () => {
    const result = validateNewAdmin(person, ["second@example.com"]);
    assert.equal(result.ok, false);
    if (!result.ok) assert.match(result.error, /already/);
  });

  it("accepts a new email, lowercased", () => {
    const result = validateNewAdmin(person, ["billy@example.com"]);
    assert.equal(result.ok, true);
    if (result.ok) assert.equal(result.admin.email, "second@example.com");
  });

  it("refuses a bad email or a missing name", () => {
    assert.equal(validateNewAdmin({ ...person, email: "nope" }, []).ok, false);
    assert.equal(validateNewAdmin({ ...person, firstName: " " }, []).ok, false);
  });
});

describe("removing an admin", () => {
  it("refuses the last admin and oneself", () => {
    assert.equal(checkRemoveAdmin({ targetId: "a", actorId: "b", adminCount: 1 }).ok, false);
    assert.equal(checkRemoveAdmin({ targetId: "a", actorId: "a", adminCount: 3 }).ok, false);
  });

  it("allows another admin when more than one remain", () => {
    assert.equal(checkRemoveAdmin({ targetId: "a", actorId: "b", adminCount: 2 }).ok, true);
  });
});

describe("a removed admin's session", () => {
  it("no longer verifies once the row is gone", async () => {
    const hash = hashPassword("a-long-enough-password");
    const token = await createSessionToken("user-1", hash, SECRET);
    assert.equal(await verifyAccountSession(token, SECRET, async () => hash), "user-1");
    assert.equal(await verifyAccountSession(token, SECRET, async () => null), null);
  });
});

describe("invite link", () => {
  const now = new Date("2027-01-05T10:00:00Z");

  it("is valid before it expires and not after", () => {
    const invite = createInvite(now);
    const stored = { tokenHash: invite.tokenHash, expiresAt: invite.expiresAt };
    assert.equal(inviteIsValid(stored, invite.token, now), true);
    const late = new Date(now.getTime() + INVITE_LIFETIME_MS);
    assert.equal(inviteIsValid(stored, invite.token, late), false);
  });

  it("is not valid for another token or once burned", () => {
    const invite = createInvite(now);
    assert.equal(
      inviteIsValid({ tokenHash: invite.tokenHash, expiresAt: invite.expiresAt }, "other", now),
      false
    );
    assert.equal(inviteIsValid({ tokenHash: null, expiresAt: null }, invite.token, now), false);
  });

  it("stores only a hash of the token", () => {
    const invite = createInvite(now);
    assert.notEqual(invite.tokenHash, invite.token);
  });

  it("sets the first password under the change-password rules, as an scrypt hash", () => {
    const weak = setInvitePassword("short", "short");
    assert.equal(weak.ok, false);
    const mismatch = setInvitePassword("a-long-enough-password", "different-password-1");
    assert.equal(mismatch.ok, false);

    const good = setInvitePassword("a-long-enough-password", "a-long-enough-password");
    assert.equal(good.ok, true);
    if (good.ok) {
      assert.match(good.hash, /^scrypt\$/);
      assert.ok(!good.hash.includes("a-long-enough-password"));
      assert.equal(verifyPassword("a-long-enough-password", good.hash), true);
    }

    // The same verdict as the own-password change on the same inputs.
    const stored = hashPassword("current-password-123");
    for (const [a, b] of [["short", "short"], ["a-long-enough-password", "different-password-1"]]) {
      const own = changePassword({
        storedHash: stored,
        currentPassword: "current-password-123",
        newPassword: a,
        confirmPassword: b,
      });
      const invited = setInvitePassword(a, b);
      assert.equal(own.ok, invited.ok);
      if (!own.ok && !invited.ok) {
        assert.equal(own.errors.newPassword, invited.errors.newPassword);
        assert.equal(own.errors.confirmPassword, invited.errors.confirmPassword);
      }
    }
  });
});

describe("alert recipients", () => {
  it("goes to every admin with alerts on", () => {
    const list = alertRecipients(
      [
        { alertsOn: true, alertEmail: "a@example.com" },
        { alertsOn: true, alertEmail: "b@example.com" },
        { alertsOn: false, alertEmail: "c@example.com" },
      ],
      "owner@example.com"
    );
    assert.deepEqual(list, ["a@example.com", "b@example.com"]);
  });

  it("falls back to notify_email when none has alerts on", () => {
    assert.deepEqual(
      alertRecipients([{ alertsOn: false, alertEmail: "c@example.com" }], "owner@example.com"),
      ["owner@example.com"]
    );
  });
});
