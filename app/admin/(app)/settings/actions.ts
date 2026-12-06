"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getAdminAccount, requireAdmin } from "@/lib/auth/require-admin";
import {
  changePassword as applyPasswordRules,
  type ChangePasswordFieldErrors,
} from "@/lib/auth/change-password";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  authSecret,
  createSessionToken,
} from "@/lib/auth/session";
import { SETTING_KEYS, setSetting } from "@/lib/settings";
import type { AdminActionState } from "../bookings/actions";

export type ChangePasswordState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: ChangePasswordFieldErrors;
};

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

// Changes the signed-in admin's own password. The account id comes from the
// session, never from the form. The returned state holds fixed messages only:
// no password is logged, returned, or echoed back into an input.
export async function changeOwnPassword(
  _previous: ChangePasswordState,
  formData: FormData
): Promise<ChangePasswordState> {
  try {
    const secret = authSecret();
    const account = await getAdminAccount();
    if (!secret || !account) {
      return { error: "Your session has ended. Sign in again." };
    }

    const result = applyPasswordRules({
      storedHash: account.passwordHash,
      currentPassword: field(formData, "currentPassword"),
      newPassword: field(formData, "newPassword"),
      confirmPassword: field(formData, "confirmPassword"),
    });
    if (!result.ok) return { fieldErrors: result.errors };

    await db
      .update(users)
      .set({ passwordHash: result.hash, updatedAt: new Date() })
      .where(eq(users.id, account.id));

    // The new hash changes the session fingerprint, which ends every other
    // session. Give this browser a fresh token so it stays signed in.
    const store = await cookies();
    store.set(
      ADMIN_SESSION_COOKIE,
      await createSessionToken(account.id, result.hash, secret),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: ADMIN_SESSION_MAX_AGE,
      }
    );

    return { ok: true };
  } catch {
    // Log no error object: a failed query can carry its parameters.
    console.error("Account credential update failed.");
    return { error: "Could not change the password. Please try again." };
  }
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function saveSettings(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const notifyEmailRaw = formData.get("notifyEmail");
    const policyRaw = formData.get("cancellationPolicy");
    const notifyEmail =
      typeof notifyEmailRaw === "string" ? notifyEmailRaw.trim().slice(0, 200) : "";
    const policy = typeof policyRaw === "string" ? policyRaw.trim().slice(0, 2000) : "";

    if (!EMAIL_PATTERN.test(notifyEmail)) {
      return { error: "The notification email doesn't look right." };
    }

    await Promise.all([
      setSetting(SETTING_KEYS.notifyEmail, notifyEmail),
      setSetting(SETTING_KEYS.cancellationPolicy, policy),
    ]);

    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (error) {
    console.error("Settings save failed:", error);
    return { error: "Could not save settings — please try again." };
  }
}
