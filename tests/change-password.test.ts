// Unit tests for the admin password change rules and session fingerprint.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { changePassword } from "../lib/auth/change-password";
import { hashPassword, verifyPassword } from "../lib/auth/password";
import {
  createSessionToken,
  verifyAccountSession,
  verifySessionToken,
} from "../lib/auth/session";

const CURRENT = "current-password-123";
const NEW = "a-brand-new-password";
const storedHash = hashPassword(CURRENT);

describe("change-password rules", () => {
  it("rejects a wrong current password", () => {
    const result = changePassword({
      storedHash,
      currentPassword: "not-the-current-one",
      newPassword: NEW,
      confirmPassword: NEW,
    });
    assert.equal(result.ok, false);
    assert.ok(!("hash" in result));
    if (!result.ok) {
      assert.ok(result.errors.currentPassword);
      assert.equal(result.errors.newPassword, undefined);
      assert.equal(result.errors.confirmPassword, undefined);
    }
  });

  it("rejects a new password under 12 characters", () => {
    const result = changePassword({
      storedHash,
      currentPassword: CURRENT,
      newPassword: "short-pw-11",
      confirmPassword: "short-pw-11",
    });
    assert.equal(result.ok, false);
    assert.ok(!("hash" in result));
    if (!result.ok) {
      assert.ok(result.errors.newPassword);
      assert.equal(result.errors.currentPassword, undefined);
      assert.equal(result.errors.confirmPassword, undefined);
    }
  });

  it("rejects two new passwords that differ", () => {
    const result = changePassword({
      storedHash,
      currentPassword: CURRENT,
      newPassword: NEW,
      confirmPassword: `${NEW}x`,
    });
    assert.equal(result.ok, false);
    assert.ok(!("hash" in result));
    if (!result.ok) {
      assert.ok(result.errors.confirmPassword);
      assert.equal(result.errors.currentPassword, undefined);
      assert.equal(result.errors.newPassword, undefined);
    }
  });

  it("never puts a password in an error message", () => {
    const result = changePassword({
      storedHash,
      currentPassword: "wrong-current-pw",
      newPassword: "tiny",
      confirmPassword: "other",
    });
    assert.equal(result.ok, false);
    const text = JSON.stringify(result);
    for (const value of ["wrong-current-pw", "tiny", "other"]) {
      assert.ok(!text.includes(value));
    }
  });

  it("returns a new hash for a valid change", () => {
    const result = changePassword({
      storedHash,
      currentPassword: CURRENT,
      newPassword: NEW,
      confirmPassword: NEW,
    });
    assert.equal(result.ok, true);
    if (result.ok) {
      assert.match(result.hash, /^scrypt\$/);
      assert.notEqual(result.hash, storedHash);
      assert.equal(verifyPassword(NEW, result.hash), true);
      assert.equal(verifyPassword(CURRENT, result.hash), false);
    }
  });
});

describe("session fingerprint", () => {
  const secret = "test-secret";
  const userId = "00000000-0000-4000-8000-000000000001";

  it("does not put the password hash in the token", async () => {
    const token = await createSessionToken(userId, storedHash, secret);
    const [payload] = token.split(".");
    const decoded = Buffer.from(payload, "base64url").toString();
    assert.ok(!decoded.includes(storedHash));
    assert.ok(!decoded.includes(storedHash.split("$")[2]));
  });

  it("accepts a token whose fingerprint matches the current hash", async () => {
    const token = await createSessionToken(userId, storedHash, secret);
    const result = await verifyAccountSession(token, secret, async () => storedHash);
    assert.equal(result, userId);
  });

  it("rejects a token with an old fingerprint after a change", async () => {
    const oldToken = await createSessionToken(userId, storedHash, secret);
    const change = changePassword({
      storedHash,
      currentPassword: CURRENT,
      newPassword: NEW,
      confirmPassword: NEW,
    });
    assert.equal(change.ok, true);
    if (!change.ok) return;

    const loadNewHash = async () => change.hash;
    assert.equal(await verifyAccountSession(oldToken, secret, loadNewHash), null);

    const freshToken = await createSessionToken(userId, change.hash, secret);
    assert.equal(await verifyAccountSession(freshToken, secret, loadNewHash), userId);

    // The Edge check (signature and expiry only) still accepts the old token.
    assert.equal(await verifySessionToken(oldToken, secret), userId);
  });

  it("rejects a token with no fingerprint", async () => {
    const encoder = new TextEncoder();
    const payload = `${userId}.${Math.floor(Date.now() / 1000) + 3600}`;
    const key = await crypto.subtle.importKey(
      "raw",
      encoder.encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const sig = Buffer.from(
      await crypto.subtle.sign("HMAC", key, encoder.encode(payload))
    ).toString("base64url");
    const legacy = `${Buffer.from(payload).toString("base64url")}.${sig}`;
    assert.equal(await verifySessionToken(legacy, secret), userId);
    assert.equal(
      await verifyAccountSession(legacy, secret, async () => storedHash),
      null
    );
  });
});
