import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { authSecret } from "@/lib/auth/session";
import { verifyResetToken } from "@/lib/auth/password-reset";
import { ExpiredNotice, ResetPasswordForm } from "./reset-form";

export const metadata: Metadata = {
  title: "Set a new admin password",
  robots: { index: false, follow: false },
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const userId = await verifyResetToken(token, authSecret(), async (id) => {
    const [row] = await db
      .select({ passwordHash: users.passwordHash })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    return row?.passwordHash ?? null;
  });

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-pine-900 px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <p className="font-display text-3xl text-cream">Vine Cliff</p>
          <p className="mt-1 eyebrow text-amber-soft">Estate Admin</p>
        </div>

        <div className="mt-8 rounded-3xl bg-cream p-7 shadow-lift sm:p-8">
          <h1 className="font-display text-2xl text-ink">New password</h1>
          <div className="mt-6">
            {userId && token ? <ResetPasswordForm token={token} /> : <ExpiredNotice />}
          </div>
        </div>
      </div>
    </main>
  );
}
