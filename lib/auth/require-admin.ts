// Session check for admin server actions and the admin layout. The middleware
// already gates every /admin route on signature and expiry, but actions and
// the layout re-verify the cookie themselves: they load the account from
// `users` and reject a token whose password fingerprint no longer matches,
// so a password change ends every older session.
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import {
  ADMIN_SESSION_COOKIE,
  authSecret,
  verifyAccountSession,
} from "@/lib/auth/session";

export type AdminAccount = { id: string; passwordHash: string };

/** The signed-in admin account, or `null` when the session is not valid. */
export async function getAdminAccount(): Promise<AdminAccount | null> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;

  let account: AdminAccount | null = null;
  const userId = await verifyAccountSession(
    token,
    authSecret(),
    async (id) => {
      const [row] = await db
        .select({ id: users.id, passwordHash: users.passwordHash })
        .from(users)
        .where(eq(users.id, id))
        .limit(1);
      account = row ?? null;
      return row?.passwordHash ?? null;
    }
  );

  return userId ? account : null;
}

export async function requireAdmin(): Promise<string> {
  const account = await getAdminAccount();
  if (!account) throw new Error("Unauthorized: admin session required.");
  return account.id;
}
