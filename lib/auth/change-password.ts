// Rules for an admin changing their own password. Pure: no database, no
// cookies. It takes the stored hash and the three form values and returns
// either field errors or the new hash to store.
//
// Error messages are fixed text: they never contain a password.
import { hashPassword, verifyPassword } from "./password";

export const MIN_PASSWORD_LENGTH = 12;

export type ChangePasswordInput = {
  storedHash: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export type ChangePasswordFieldErrors = {
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
};

export type ChangePasswordResult =
  | { ok: true; hash: string }
  | { ok: false; errors: ChangePasswordFieldErrors };

export function changePassword(input: ChangePasswordInput): ChangePasswordResult {
  const errors: ChangePasswordFieldErrors = {};

  if (!input.currentPassword || !verifyPassword(input.currentPassword, input.storedHash)) {
    errors.currentPassword = "The current password is not correct.";
  }

  if ([...input.newPassword].length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (input.confirmPassword !== input.newPassword) {
    errors.confirmPassword = "The two new passwords are not the same.";
  }

  if (errors.currentPassword || errors.newPassword || errors.confirmPassword) {
    return { ok: false, errors };
  }

  return { ok: true, hash: hashPassword(input.newPassword) };
}
