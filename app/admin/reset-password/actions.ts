"use server";

import { redirect } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { authSecret } from "@/lib/auth/session";
import {
  resetPassword,
  type ResetPasswordFieldErrors,
} from "@/lib/auth/password-reset";

export type ResetPasswordState = {
  expired?: boolean;
  error?: string;
  fieldErrors?: ResetPasswordFieldErrors;
};

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

export async function setNewPassword(
  _prevState: ResetPasswordState,
  formData: FormData
): Promise<ResetPasswordState> {
  const secret = authSecret();
  if (!secret) {
    return {
      error:
        "Admin access is not configured yet. Set the AUTH_SECRET environment variable.",
    };
  }

  let oldHash: string | null = null;
  const result = await resetPassword({
    token: field(formData, "token"),
    secret,
    newPassword: field(formData, "newPassword"),
    confirmPassword: field(formData, "confirmPassword"),
    loadPasswordHash: async (id) => {
      const [row] = await db
        .select({ passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.id, id))
        .limit(1);
      oldHash = row?.passwordHash ?? null;
      return oldHash;
    },
  });

  if (!result.ok) {
    return result.expired
      ? { expired: true }
      : { fieldErrors: result.errors };
  }

  try {
    // Only replace the hash we checked the token against, so two submits of
    // one link cannot both win.
    const updated = await db
      .update(users)
      .set({ passwordHash: result.hash, updatedAt: new Date() })
      .where(
        and(eq(users.id, result.userId), eq(users.passwordHash, oldHash ?? ""))
      )
      .returning({ id: users.id });
    if (updated.length === 0) return { expired: true };
  } catch {
    // Log no error object: a failed query can carry its parameters.
    console.error("Password reset failed.");
    return { error: "Could not set the password. Please try again." };
  }

  redirect("/admin/login?reset=1");
}
