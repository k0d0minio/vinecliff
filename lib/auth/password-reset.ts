// Password reset tokens and rules. Pure: no database, no cookies, no email
// client; the caller passes in what it needs.
//
// A reset token is `base64url(payload).signature`, where the payload is
// `<userId>.<expiryUnixSeconds>.<passwordFingerprint>`. The signature covers
// `password-reset:` plus the payload, so a session token can never be used as
// a reset token. It is used once because setting the password changes the
// fingerprint, and it stops one hour after it is made.
import { MIN_PASSWORD_LENGTH } from "./change-password";
import { hashPassword } from "./password";
import {
  base64urlDecode,
  base64urlEncode,
  passwordFingerprint,
  safeEqual,
  sign,
} from "./session";

export const RESET_TOKEN_MAX_AGE = 60 * 60;

const PREFIX = "password-reset:";
const encoder = new TextEncoder();

const nowSeconds = () => Math.floor(Date.now() / 1000);

export async function createResetToken(
  userId: string,
  passwordHash: string,
  secret: string,
  now: number = nowSeconds()
): Promise<string> {
  const fingerprint = await passwordFingerprint(passwordHash, secret);
  const payload = `${userId}.${now + RESET_TOKEN_MAX_AGE}.${fingerprint}`;
  const signature = await sign(PREFIX + payload, secret);
  return `${base64urlEncode(encoder.encode(payload))}.${signature}`;
}

/**
 * The user id of a reset token whose signature, expiry and fingerprint all
 * hold against the account's current password hash, else `null`.
 */
export async function verifyResetToken(
  token: string | undefined,
  secret: string | null,
  loadPasswordHash: (userId: string) => Promise<string | null>,
  now: number = nowSeconds()
): Promise<string | null> {
  if (!token || !secret) return null;
  const [encodedPayload, signature, ...rest] = token.split(".");
  if (!encodedPayload || !signature || rest.length > 0) return null;

  let payload: string;
  try {
    payload = new TextDecoder().decode(base64urlDecode(encodedPayload));
  } catch {
    return null;
  }

  if (!safeEqual(signature, await sign(PREFIX + payload, secret))) return null;

  const [userId, expiryRaw, fingerprint] = payload.split(".");
  const expiry = Number(expiryRaw);
  if (!userId || !fingerprint || !Number.isFinite(expiry) || expiry <= now) {
    return null;
  }

  const passwordHash = await loadPasswordHash(userId);
  if (!passwordHash) return null;
  const expected = await passwordFingerprint(passwordHash, secret);
  return safeEqual(fingerprint, expected) ? userId : null;
}

export type ResetLinkInput = {
  email: string;
  secret: string;
  baseUrl: string;
  findAccount: (
    email: string
  ) => Promise<{ id: string; passwordHash: string } | null>;
  send: (message: { to: string; link: string }) => Promise<void>;
  now?: number;
};

/**
 * Send a reset link when the email belongs to an account. Always returns the
 * same result, so the answer never shows which emails exist.
 */
export async function requestResetLink(
  input: ResetLinkInput
): Promise<{ sent: true }> {
  const email = input.email.trim().toLowerCase();
  const account = email ? await input.findAccount(email) : null;
  if (account) {
    const token = await createResetToken(
      account.id,
      account.passwordHash,
      input.secret,
      input.now
    );
    await input.send({
      to: email,
      link: `${input.baseUrl}/admin/reset-password?token=${token}`,
    });
  }
  return { sent: true };
}

export type ResetPasswordFieldErrors = {
  newPassword?: string;
  confirmPassword?: string;
};

export type ResetPasswordResult =
  | { ok: true; userId: string; hash: string }
  | { ok: false; expired: true }
  | { ok: false; expired?: false; errors: ResetPasswordFieldErrors };

/** Check the token, then the new password by the change-password rules. */
export async function resetPassword(input: {
  token: string | undefined;
  secret: string;
  newPassword: string;
  confirmPassword: string;
  loadPasswordHash: (userId: string) => Promise<string | null>;
  now?: number;
}): Promise<ResetPasswordResult> {
  const userId = await verifyResetToken(
    input.token,
    input.secret,
    input.loadPasswordHash,
    input.now
  );
  if (!userId) return { ok: false, expired: true };

  const errors: ResetPasswordFieldErrors = {};
  if ([...input.newPassword].length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  if (input.confirmPassword !== input.newPassword) {
    errors.confirmPassword = "The two new passwords are not the same.";
  }
  if (errors.newPassword || errors.confirmPassword) {
    return { ok: false, errors };
  }
  return { ok: true, userId, hash: hashPassword(input.newPassword) };
}
