// Tests for the admin password reset: token life, one use, the mail, the
// password rules and the middleware gate. Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { middleware } from "../middleware";
import { hashPassword } from "../lib/auth/password";
import {
  createResetToken,
  requestResetLink,
  resetPassword,
  verifyResetToken,
} from "../lib/auth/password-reset";
import { createSessionToken, verifyAccountSession } from "../lib/auth/session";

const SECRET = "test-secret";
const NOW = 1_800_000_000;
let hash = hashPassword("the-old-password-123");
const load = async (id: string) => (id === "u1" ? hash : null);
const NEW = "a-brand-new-password";

describe("middleware", () => {
  const run = (path: string) =>
    middleware(new NextRequest(`https://example.com${path}`));
  process.env.AUTH_SECRET = SECRET;

  it("lets both reset pages through without a session", async () => {
    for (const path of ["/admin/forgot-password", "/admin/reset-password"]) {
      const res = await run(path);
      assert.equal(res.headers.get("location"), null, path);
    }
  });

  it("still redirects every other admin path to login", async () => {
    for (const path of ["/admin", "/admin/bookings", "/admin/forgot-password/x"]) {
      const res = await run(path);
      assert.match(res.headers.get("location") ?? "", /\/admin\/login/, path);
    }
  });
});

describe("reset link", () => {
  const sent: Array<{ to: string; link: string }> = [];
  const input = (email: string) => ({
    email,
    secret: SECRET,
    baseUrl: "https://site.test",
    now: NOW,
    findAccount: async (e: string) =>
      e === "owner@example.com" ? { id: "u1", passwordHash: hash } : null,
    send: async (m: { to: string; link: string }) => {
      sent.push(m);
    },
  });

  it("sends one mail for a known email, trimmed and lowercased", async () => {
    const result = await requestResetLink(input("  Owner@Example.com "));
    assert.deepEqual(result, { sent: true });
    assert.equal(sent.length, 1);
    assert.equal(sent[0].to, "owner@example.com");
    assert.match(sent[0].link, /^https:\/\/site\.test\/admin\/reset-password\?token=[\w.-]+$/);
  });

  it("sends nothing for an unknown or empty email, with the same result", async () => {
    const before = sent.length;
    assert.deepEqual(await requestResetLink(input("nobody@example.com")), { sent: true });
    assert.deepEqual(await requestResetLink(input("  ")), { sent: true });
    assert.equal(sent.length, before);
  });
});

describe("reset token", () => {
  it("works at 59 minutes and fails at 61", async () => {
    const token = await createResetToken("u1", hash, SECRET, NOW);
    assert.equal(await verifyResetToken(token, SECRET, load, NOW + 59 * 60), "u1");
    assert.equal(await verifyResetToken(token, SECRET, load, NOW + 61 * 60), null);
  });

  it("refuses tampered, malformed and empty tokens", async () => {
    const token = await createResetToken("u1", hash, SECRET, NOW);
    const [payload, sig] = token.split(".");
    const bad = [
      "",
      undefined,
      "garbage",
      "a.b.c",
      `${payload}.${sig.slice(0, -2)}xx`,
      `${Buffer.from("u1.9999999999.x").toString("base64url")}.${sig}`,
    ];
    for (const t of bad) {
      assert.equal(await verifyResetToken(t, SECRET, load, NOW), null, String(t));
    }
    assert.equal(await verifyResetToken(token, "other-secret", load, NOW), null);
  });

  it("is not accepted from a session token", async () => {
    const session = await createSessionToken("u1", hash, SECRET, 3600, NOW);
    assert.equal(await verifyResetToken(session, SECRET, load, NOW), null);
  });
});

describe("setting the password", () => {
  it("checks the change-password rules", async () => {
    const token = await createResetToken("u1", hash, SECRET, NOW);
    const base = { token, secret: SECRET, loadPasswordHash: load, now: NOW };
    const short = await resetPassword({ ...base, newPassword: "short", confirmPassword: "short" });
    assert.deepEqual(short, { ok: false, errors: { newPassword: "Use at least 12 characters." } });
    const diff = await resetPassword({ ...base, newPassword: NEW, confirmPassword: NEW + "x" });
    assert.deepEqual(diff, {
      ok: false,
      errors: { confirmPassword: "The two new passwords are not the same." },
    });
  });

  it("replaces the hash, ends old sessions, and refuses the token a second time", async () => {
    const oldHash = hash;
    const session = await createSessionToken("u1", oldHash, SECRET, 3600, NOW);
    const token = await createResetToken("u1", oldHash, SECRET, NOW);
    const base = { token, secret: SECRET, loadPasswordHash: load, now: NOW + 60 };

    const first = await resetPassword({ ...base, newPassword: NEW, confirmPassword: NEW });
    assert.equal(first.ok, true);
    if (!first.ok) throw new Error("expected ok");
    assert.notEqual(first.hash, oldHash);
    hash = first.hash;

    assert.equal(await verifyAccountSession(session, SECRET, load, NOW + 60), null);
    const second = await resetPassword({ ...base, newPassword: NEW, confirmPassword: NEW });
    assert.deepEqual(second, { ok: false, expired: true });
  });
});
