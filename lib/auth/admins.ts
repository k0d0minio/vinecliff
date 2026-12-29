// Rules for the owner adding and removing admins, and for the invite link a
// new admin sets their first password on. Pure: no database, no cookies. The
// actions in app/admin/(app)/settings/actions.ts and app/invite do the I/O.
import { createHash, randomBytes } from "node:crypto";
import { checkNewPassword, type ChangePasswordFieldErrors } from "./change-password";
import { hashPassword } from "./password";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** How long an invite link works. */
export const INVITE_LIFETIME_MS = 7 * 24 * 60 * 60 * 1000;

/** Stored as the password hash of an admin who has not set one yet; it can never verify. */
export const PENDING_PASSWORD_HASH = "invite-pending";

export type NewAdminInput = { firstName: string; lastName: string; email: string };

export type NewAdminResult =
  | { ok: true; admin: NewAdminInput }
  | { ok: false; error: string };

/** Checks the add form. `existingEmails` are the emails already in `users`. */
export function validateNewAdmin(
  input: NewAdminInput,
  existingEmails: readonly string[]
): NewAdminResult {
  const firstName = input.firstName.trim().slice(0, 100);
  const lastName = input.lastName.trim().slice(0, 100);
  const email = input.email.trim().toLowerCase().slice(0, 200);

  if (!firstName || !lastName) return { ok: false, error: "Enter a first and last name." };
  if (!EMAIL_PATTERN.test(email)) return { ok: false, error: "The email doesn't look right." };
  if (existingEmails.some((e) => e.trim().toLowerCase() === email)) {
    return { ok: false, error: "That email is already an admin." };
  }
  return { ok: true, admin: { firstName, lastName, email } };
}

export type RemoveCheck = { ok: true } | { ok: false; error: string };

/** Nobody removes themself, and the last admin stays. */
export function checkRemoveAdmin(input: {
  targetId: string;
  actorId: string;
  adminCount: number;
}): RemoveCheck {
  if (input.targetId === input.actorId) {
    return { ok: false, error: "You can't remove yourself." };
  }
  if (input.adminCount <= 1) {
    return { ok: false, error: "The last admin can't be removed." };
  }
  return { ok: true };
}

export function hashInviteToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** A new single-use token: send `token` by mail, store `tokenHash` and `expiresAt`. */
export function createInvite(now: Date = new Date()) {
  const token = randomBytes(32).toString("base64url");
  return {
    token,
    tokenHash: hashInviteToken(token),
    expiresAt: new Date(now.getTime() + INVITE_LIFETIME_MS),
  };
}

/** True when the token matches the stored hash and has not expired. */
export function inviteIsValid(
  stored: { tokenHash: string | null; expiresAt: Date | null },
  token: string,
  now: Date = new Date()
): boolean {
  if (!stored.tokenHash || !stored.expiresAt || !token) return false;
  if (stored.expiresAt.getTime() <= now.getTime()) return false;
  return hashInviteToken(token) === stored.tokenHash;
}

export type InvitePasswordResult =
  | { ok: true; hash: string }
  | { ok: false; errors: Pick<ChangePasswordFieldErrors, "newPassword" | "confirmPassword"> };

/** The first password: the same rules as the password change, stored as a scrypt hash. */
export function setInvitePassword(newPassword: string, confirmPassword: string): InvitePasswordResult {
  const errors = checkNewPassword(newPassword, confirmPassword);
  if (errors.newPassword || errors.confirmPassword) return { ok: false, errors };
  return { ok: true, hash: hashPassword(newPassword) };
}

export type AlertAdmin = { alertsOn: boolean; alertEmail: string | null };

/** Every admin with alerts on and an address; else the estate's notification email. */
export function alertRecipients(admins: readonly AlertAdmin[], fallback: string): string[] {
  const list = admins
    .filter((a) => a.alertsOn && a.alertEmail && EMAIL_PATTERN.test(a.alertEmail))
    .map((a) => a.alertEmail as string);
  const unique = [...new Set(list)];
  return unique.length ? unique : [fallback];
}
