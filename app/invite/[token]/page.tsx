import type { Metadata } from "next";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { hashInviteToken, inviteIsValid } from "@/lib/auth/admins";
import { InviteForm } from "./invite-form";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Set your password",
  robots: { index: false, follow: false },
};

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const [row] = await db
    .select({ tokenHash: users.inviteTokenHash, expiresAt: users.inviteExpiresAt })
    .from(users)
    .where(eq(users.inviteTokenHash, hashInviteToken(token)))
    .limit(1);
  const valid = row ? inviteIsValid(row, token) : false;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-pine-900 px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <p className="font-display text-3xl text-cream">Vine Cliff</p>
          <p className="mt-1 eyebrow text-amber-soft">Estate Admin</p>
        </div>
        <div className="mt-8 rounded-3xl bg-cream p-7 shadow-lift sm:p-8">
          <h1 className="font-display text-2xl text-ink">Set your password</h1>
          {valid ? (
            <div className="mt-6">
              <InviteForm token={token} />
            </div>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">
              This link has expired or was already used. Ask for a new invite.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
