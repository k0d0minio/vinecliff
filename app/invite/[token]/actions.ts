"use server";

import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashInviteToken, setInvitePassword } from "@/lib/auth/admins";
import type { ChangePasswordFieldErrors } from "@/lib/auth/change-password";

export type InviteState = {
  error?: string;
  fieldErrors?: Pick<ChangePasswordFieldErrors, "newPassword" | "confirmPassword">;
};

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

// Sets the first password from the emailed link. The token is checked and
// burned in one UPDATE, so a link works once; the plaintext password is only
// ever hashed, never stored, logged or returned.
export async function acceptInvite(
  _previous: InviteState,
  formData: FormData
): Promise<InviteState> {
  const token = field(formData, "token");
  const result = setInvitePassword(field(formData, "newPassword"), field(formData, "confirmPassword"));
  if (!result.ok) return { fieldErrors: result.errors };

  try {
    const updated = await db
      .update(users)
      .set({
        passwordHash: result.hash,
        inviteTokenHash: null,
        inviteExpiresAt: null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(users.inviteTokenHash, hashInviteToken(token)),
          gt(users.inviteExpiresAt, new Date())
        )
      )
      .returning({ id: users.id });
    if (!updated.length) {
      return { error: "This link has expired or was already used. Ask for a new invite." };
    }
  } catch {
    console.error("Invite password set failed.");
    return { error: "Could not set the password. Please try again." };
  }

  redirect("/admin/login");
}
