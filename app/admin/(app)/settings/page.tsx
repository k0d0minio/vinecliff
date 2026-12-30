import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { getAdminAccount } from "@/lib/auth/require-admin";
import { getNotifyEmail, getCancellationPolicy } from "@/lib/settings";
import { buttonVariants } from "../../../components/ui/button";
import { PageHeader, Card } from "../components/page-shell";
import { logout } from "../actions";
import { CancellationPolicyForm, NotifyEmailForm } from "./settings-form";
import { AddAdminForm, OwnAlertsForm, RemoveAdminForm } from "./admins-form";
import { ChangePasswordForm } from "./change-password-form";

export const dynamic = "force-dynamic";
export const metadata = { title: "Settings" };

const details = [
  { label: "Business name", value: site.fullName },
  { label: "Phone", value: site.phone },
  { label: "Email", value: site.email },
  { label: "Address", value: site.address.full },
];

function Section({
  title,
  line,
  children,
}: {
  title: string;
  line: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <h2 className="font-display text-lg text-blue-900">{title}</h2>
      <p className="mt-1 text-sm text-blue-900">{line}</p>
      <div className="mt-4">{children}</div>
    </Card>
  );
}

export default async function SettingsPage() {
  const [notifyEmail, cancellationPolicy, admins, me] = await Promise.all([
    getNotifyEmail(),
    getCancellationPolicy(),
    db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        alertEmail: users.alertEmail,
        alertsOn: users.alertsOn,
        invitePending: users.inviteTokenHash,
      })
      .from(users)
      .orderBy(asc(users.createdAt)),
    getAdminAccount(),
  ]);
  const own = admins.find((admin) => admin.id === me?.id);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Change how bookings reach you and what guests are told."
      />

      <Section
        title="Emails to you"
        line="Where we send new booking requests, cancellations and enquiries. Only you see this."
      >
        <NotifyEmailForm notifyEmail={notifyEmail} />
      </Section>

      <Section
        title="Admins"
        line="Everyone who can sign in here, each with their own password. Alerts go to every admin who has them on, else to the email above."
      >
        <ul className="divide-y divide-pine-100">
          {admins.map((admin) => (
            <li
              key={admin.id}
              className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink">
                  {admin.firstName} {admin.lastName}
                </p>
                <p className="break-words text-sm text-ink-soft">{admin.email}</p>
                <p className="break-words text-xs text-stone">
                  {admin.alertsOn && admin.alertEmail
                    ? `Alerts to ${admin.alertEmail}`
                    : "Alerts off"}
                  {admin.invitePending ? " · Invite sent" : ""}
                </p>
              </div>
              {admin.id !== me?.id ? (
                <RemoveAdminForm
                  id={admin.id}
                  name={`${admin.firstName} ${admin.lastName}`}
                />
              ) : null}
            </li>
          ))}
        </ul>
        <div className="mt-4">
          <AddAdminForm />
        </div>
      </Section>

      {own ? (
        <Section title="Your alerts" line="Where your own alerts go, and whether you get them.">
          <OwnAlertsForm alertEmail={own.alertEmail ?? ""} alertsOn={own.alertsOn} />
        </Section>
      ) : null}

      <Section
        title="Cancellation policy"
        line="What guests read about cancelling, on each space page, their booking page and in their emails."
      >
        <CancellationPolicyForm cancellationPolicy={cancellationPolicy ?? ""} />
      </Section>

      <Section
        title="Your password"
        line="Change the password you use to sign in here."
      >
        <ChangePasswordForm />
      </Section>

      <Section
        title="Business details"
        line="These appear on the website. To change them, ask Jamie."
      >
        <dl className="divide-y divide-stone/30">
          {details.map((row) => (
            <div
              key={row.label}
              className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <dt className="text-sm text-stone">{row.label}</dt>
              <dd className="break-words text-sm font-medium text-blue-900 sm:text-right">
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      </Section>

      <form action={logout}>
        <button
          type="submit"
          className={cn(buttonVariants({ variant: "outline", size: "md" }))}
        >
          <LogOut className="size-4" />
          Sign out
        </button>
      </form>
    </div>
  );
}
