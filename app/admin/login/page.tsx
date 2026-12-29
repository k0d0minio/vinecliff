import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; reset?: string }>;
}) {
  const { from, reset } = await searchParams;
  const safeFrom = from?.startsWith("/admin") ? from : undefined;

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-blue-900 px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <p className="font-display text-3xl text-white">Vine Cliff</p>
          <p className="mt-1 eyebrow text-green">Estate Admin</p>
        </div>

        <div className="mt-8 rounded-3xl bg-white p-7 shadow-lift sm:p-8">
          <h1 className="font-display text-2xl text-blue-900">Sign in</h1>
          <p className="mt-1 text-sm text-blue-900">
            This area is private to the estate owners.
          </p>
          {reset === "1" ? (
            <p role="status" className="mt-4 text-sm text-ink-soft">
              Your password has been reset. Sign in with the new one.
            </p>
          ) : null}
          <div className="mt-6">
            <LoginForm from={safeFrom} />
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm text-white/70 transition-colors hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Back to the website
          </Link>
        </div>
      </div>
    </main>
  );
}
