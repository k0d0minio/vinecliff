import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminAccount } from "@/lib/auth/require-admin";
import { Sidebar } from "./components/sidebar";

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s · Vine Cliff Admin",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // The middleware checks signature and expiry only. Here we also check the
  // token against the account, so a session ended by a password change stops.
  if (!(await getAdminAccount())) redirect("/admin/login");

  return (
    <div className="min-h-dvh bg-cream lg:pl-64">
      <Sidebar />
      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
        {children}
      </main>
    </div>
  );
}
