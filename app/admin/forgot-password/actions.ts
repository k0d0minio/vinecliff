"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { authSecret } from "@/lib/auth/session";
import { requestResetLink } from "@/lib/auth/password-reset";
import { passwordResetEmail, sendEmail, siteBaseUrl } from "@/lib/email";

export type ForgotPasswordState = { sent?: boolean; error?: string };

export async function requestPasswordReset(
  _prevState: ForgotPasswordState,
  formData: FormData
): Promise<ForgotPasswordState> {
  const secret = authSecret();
  if (!secret) {
    return {
      error:
        "Admin access is not configured yet. Set the AUTH_SECRET environment variable.",
    };
  }

  return requestResetLink({
    email: String(formData.get("email") ?? ""),
    secret,
    baseUrl: siteBaseUrl(),
    findAccount: async (email) => {
      const [row] = await db
        .select({ id: users.id, passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
      return row ?? null;
    },
    send: async ({ to, link }) => {
      const { subject, html } = passwordResetEmail(link);
      await sendEmail({ to, subject, html });
    },
  });
}
