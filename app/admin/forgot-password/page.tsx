import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ForgotPasswordForm } from "./forgot-form";

export const metadata: Metadata = {
  title: "Reset admin password",
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-pine-900 px-5 py-16">
      <div className="w-full max-w-sm">
        <div className="text-center">
          <p className="font-display text-3xl text-cream">Vine Cliff</p>
          <p className="mt-1 eyebrow text-amber-soft">Estate Admin</p>
        </div>

        <div className="mt-8 rounded-3xl bg-cream p-7 shadow-lift sm:p-8">
          <h1 className="font-display text-2xl text-ink">Forgot your password?</h1>
          <div className="mt-6">
            <ForgotPasswordForm />
          </div>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/admin/login"
            className="inline-flex items-center gap-1.5 text-sm text-cream/70 transition-colors hover:text-cream"
          >
            <ArrowLeft className="size-4" />
            Back to sign in
          </Link>
        </div>
      </div>
    </main>
  );
}
