// Estate-wide settings stored as key/value rows and edited in /admin/settings.
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { settings, users } from "@/lib/db/schema";
import { alertRecipients } from "@/lib/auth/admins";
import { sendEmail, type EmailMessage } from "@/lib/email";
import { defaultCancellationPolicy, site } from "@/lib/site";

export const SETTING_KEYS = {
  notifyEmail: "notify_email",
  cancellationPolicy: "cancellation_policy",
} as const;

export async function getSetting(key: string): Promise<string | null> {
  const [row] = await db
    .select({ value: settings.value })
    .from(settings)
    .where(eq(settings.key, key))
    .limit(1);
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string): Promise<void> {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedAt: new Date() },
    });
}

/** Where owner notifications (new requests, enquiries, cancellations) go. */
export async function getNotifyEmail(): Promise<string> {
  return (await getSetting(SETTING_KEYS.notifyEmail)) ?? site.email;
}

/** Guest-facing cancellation policy, shown on forms, status pages and emails. */
export async function getCancellationPolicy(): Promise<string | null> {
  return (await getSetting(SETTING_KEYS.cancellationPolicy)) ?? defaultCancellationPolicy;
}

/** Who gets owner alerts: every admin with alerts on, else `notify_email`. */
export async function getAlertRecipients(): Promise<string[]> {
  const admins = await db
    .select({ alertsOn: users.alertsOn, alertEmail: users.alertEmail })
    .from(users);
  return alertRecipients(admins, await getNotifyEmail());
}

/** Sends one owner alert to every recipient. */
export async function sendOwnerEmail(message: Omit<EmailMessage, "to">): Promise<void> {
  const recipients = await getAlertRecipients();
  await Promise.all(recipients.map((to) => sendEmail({ to, ...message })));
}
