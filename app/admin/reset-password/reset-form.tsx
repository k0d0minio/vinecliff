"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { Lock, AlertCircle, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "../../components/ui/button";
import { setNewPassword, type ResetPasswordState } from "./actions";

const inputClass =
  "h-12 w-full rounded-full border border-pine-100 bg-cream-100 pl-11 pr-4 text-sm text-ink outline-none transition-colors placeholder:text-stone/70 focus:border-pine-400 focus:ring-2 focus:ring-pine-600/20";

export function ExpiredNotice() {
  return (
    <div className="space-y-4">
      <p role="alert" className="text-sm text-ink-soft">
        This link has expired or was already used.
      </p>
      <Link
        href="/admin/forgot-password"
        className={cn(buttonVariants({ variant: "primary", size: "lg" }), "w-full")}
      >
        Ask for a new link
      </Link>
    </div>
  );
}

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(buttonVariants({ variant: "primary", size: "lg" }), "w-full")}
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" />
          Saving…
        </>
      ) : (
        "Set password"
      )}
    </button>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="text-sm text-[#9a5a12]">
      {message}
    </p>
  ) : null;
}

export function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction] = useActionState<ResetPasswordState, FormData>(
    setNewPassword,
    {}
  );

  if (state.expired) return <ExpiredNotice />;

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="token" value={token} />

      <div className="space-y-2">
        <label htmlFor="newPassword" className="block text-sm font-medium text-ink-soft">
          New password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            autoFocus
            required
            className={inputClass}
          />
        </div>
        <FieldError message={state.fieldErrors?.newPassword} />
      </div>

      <div className="space-y-2">
        <label htmlFor="confirmPassword" className="block text-sm font-medium text-ink-soft">
          Confirm new password
        </label>
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            className={inputClass}
          />
        </div>
        <FieldError message={state.fieldErrors?.confirmPassword} />
      </div>

      {state.error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-2xl bg-amber/10 px-4 py-3 text-sm text-[#9a5a12]"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />
          <span>{state.error}</span>
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
