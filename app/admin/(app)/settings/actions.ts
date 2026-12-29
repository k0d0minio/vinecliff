"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { asc, eq } from "drizzle-orm";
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
import {
  EMAIL_PATTERN,
  PENDING_PASSWORD_HASH,
  checkRemoveAdmin,
  createInvite,
  validateNewAdmin,
} from "@/lib/auth/admins";
import { adminInviteEmail, sendEmail } from "@/lib/email";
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

// Saves only the notification email.
export async function saveNotifyEmail(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const raw = formData.get("notifyEmail");
    const notifyEmail = typeof raw === "string" ? raw.trim().slice(0, 200) : "";

    if (!EMAIL_PATTERN.test(notifyEmail)) {
      return { error: "The notification email doesn't look right." };
    }

    await setSetting(SETTING_KEYS.notifyEmail, notifyEmail);

    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (error) {
    console.error("Notification email save failed:", error);
    return { error: "Could not save — please try again." };
  }
}

// Saves only the cancellation policy. An empty policy is allowed.
export async function saveCancellationPolicy(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const raw = formData.get("cancellationPolicy");
    const policy = typeof raw === "string" ? raw.trim().slice(0, 2000) : "";

    await setSetting(SETTING_KEYS.cancellationPolicy, policy);

    revalidatePath("/admin/settings");
    return { ok: true };
  } catch (error) {
    console.error("Cancellation policy save failed:", error);
    return { error: "Could not save — please try again." };
  }
}

// Adds an admin and mails them a single-use link to set their own password.
export async function addAdmin(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const existing = await db.select({ email: users.email }).from(users);
    const checked = validateNewAdmin(
      {
        firstName: field(formData, "firstName"),
        lastName: field(formData, "lastName"),
        email: field(formData, "email"),
      },
      existing.map((row) => row.email)
    );
    if (!checked.ok) return { error: checked.error };

    const invite = createInvite();
    // The unique email index settles a race between two adds of one email.
    const inserted = await db
      .insert(users)
      .values({
        ...checked.admin,
        passwordHash: PENDING_PASSWORD_HASH,
        inviteTokenHash: invite.tokenHash,
        inviteExpiresAt: invite.expiresAt,
      })
      .onConflictDoNothing({ target: users.email })
      .returning({ id: users.id });
    if (!inserted.length) return { error: "That email is already an admin." };

    await sendEmail({
      to: checked.admin.email,
      ...adminInviteEmail({ firstName: checked.admin.firstName, token: invite.token }),
    });

    revalidatePath("/admin/settings");
    return { ok: true };
  } catch {
    // Log no error object: a failed query can carry its parameters.
    console.error("Adding an admin failed.");
    return { error: "Could not add the admin — please try again." };
  }
}

// Removes an admin by deleting the row: their session no longer finds an
// account (see getAdminAccount), so every /admin page sends them to login.
export async function removeAdmin(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    const actorId = await requireAdmin();
    const rows = await db.select({ id: users.id }).from(users).orderBy(asc(users.createdAt));
    const check = checkRemoveAdmin({
      targetId: field(formData, "id"),
      actorId,
      adminCount: rows.length,
    });
    if (!check.ok) return { error: check.error };

    await db.delete(users).where(eq(users.id, field(formData, "id")));

    revalidatePath("/admin/settings");
    return { ok: true };
  } catch {
    console.error("Removing an admin failed.");
    return { error: "Could not remove the admin — please try again." };
  }
}

// Saves the signed-in admin's own alert address and on/off.
export async function saveOwnAlerts(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    const id = await requireAdmin();
    const alertEmail = field(formData, "alertEmail").trim().slice(0, 200);
    const alertsOn = formData.get("alertsOn") === "on";

    if (alertEmail && !EMAIL_PATTERN.test(alertEmail)) {
      return { error: "The alert email doesn't look right." };
    }
    if (alertsOn && !alertEmail) {
      return { error: "Enter an alert email to turn alerts on." };
    }

    await db
      .update(users)
      .set({ alertEmail: alertEmail || null, alertsOn, updatedAt: new Date() })
      .where(eq(users.id, id));

    revalidatePath("/admin/settings");
    return { ok: true };
  } catch {
    console.error("Alert settings save failed.");
    return { error: "Could not save — please try again." };
  }
}
