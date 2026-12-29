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

/** The rules for a new password, shared with the invite link's first password. */
export function checkNewPassword(
  newPassword: string,
  confirmPassword: string
): Pick<ChangePasswordFieldErrors, "newPassword" | "confirmPassword"> {
  const errors: Pick<ChangePasswordFieldErrors, "newPassword" | "confirmPassword"> = {};

  if ([...newPassword].length < MIN_PASSWORD_LENGTH) {
    errors.newPassword = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
  }

  if (confirmPassword !== newPassword) {
    errors.confirmPassword = "The two new passwords are not the same.";
  }

  return errors;
}

export function changePassword(input: ChangePasswordInput): ChangePasswordResult {
  const errors: ChangePasswordFieldErrors = {};

  if (!input.currentPassword || !verifyPassword(input.currentPassword, input.storedHash)) {
    errors.currentPassword = "The current password is not correct.";
  }

  Object.assign(errors, checkNewPassword(input.newPassword, input.confirmPassword));

  if (errors.currentPassword || errors.newPassword || errors.confirmPassword) {
    return { ok: false, errors };
  }

  return { ok: true, hash: hashPassword(input.newPassword) };
}
