"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Check, KeyRound, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/app/components/ui/button";
import { FormError, Input, Label } from "@/app/components/ui/field";
import { changeOwnPassword, type ChangePasswordState } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(buttonVariants({ variant: "primary", size: "md" }))}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <KeyRound className="size-4" />}
      Change password
    </button>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-xs text-[#9a5a12]">
      {message}
    </p>
  );
}

// The inputs are never given a value from the server, so no password is
// echoed back after the action runs.
export function ChangePasswordForm() {
  const [state, formAction] = useActionState<ChangePasswordState, FormData>(
    changeOwnPassword,
    {}
  );
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="currentPassword">Current password</Label>
        <Input
          id="currentPassword"
          name="currentPassword"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={errors.currentPassword ? true : undefined}
          aria-describedby={errors.currentPassword ? "currentPassword-error" : undefined}
        />
        <FieldError id="currentPassword-error" message={errors.currentPassword} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="newPassword">New password</Label>
        <Input
          id="newPassword"
          name="newPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={12}
          aria-invalid={errors.newPassword ? true : undefined}
          aria-describedby={errors.newPassword ? "newPassword-error" : undefined}
        />
        <p className="text-xs text-stone">At least 12 characters.</p>
        <FieldError id="newPassword-error" message={errors.newPassword} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirmPassword">New password again</Label>
        <Input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          aria-invalid={errors.confirmPassword ? true : undefined}
          aria-describedby={errors.confirmPassword ? "confirmPassword-error" : undefined}
        />
        <FieldError id="confirmPassword-error" message={errors.confirmPassword} />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton />
        {state.ok ? (
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-pine-700">
            <Check className="size-4" />
            Password changed
          </p>
        ) : null}
      </div>
      <FormError message={state.error} />
    </form>
  );
}
