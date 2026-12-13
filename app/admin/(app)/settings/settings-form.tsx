"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Loader2, Save } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/app/components/ui/button";
import { FormError, Input, Label, Textarea } from "@/app/components/ui/field";
import type { AdminActionState } from "../bookings/actions";
import { saveCancellationPolicy, saveNotifyEmail } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(buttonVariants({ variant: "primary", size: "md" }))}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
      Save
    </button>
  );
}

// Each form keeps its own state, so "Saved" and errors show only in the
// section that was saved.
function SaveRow({ state }: { state: AdminActionState }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton />
        {state.ok ? (
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-pine-700">
            <Check className="size-4" />
            Saved
          </p>
        ) : null}
      </div>
      <FormError message={state.error} />
    </>
  );
}

export function NotifyEmailForm({ notifyEmail }: { notifyEmail: string }) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    saveNotifyEmail,
    {}
  );

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="notifyEmail">Notification email</Label>
        <Input
          id="notifyEmail"
          name="notifyEmail"
          type="email"
          defaultValue={notifyEmail}
          required
          maxLength={200}
        />
      </div>
      <SaveRow state={state} />
    </form>
  );
}

export function CancellationPolicyForm({
  cancellationPolicy,
}: {
  cancellationPolicy: string;
}) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(
    saveCancellationPolicy,
    {}
  );

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="cancellationPolicy">Cancellation policy</Label>
        <Textarea
          id="cancellationPolicy"
          name="cancellationPolicy"
          defaultValue={cancellationPolicy}
          maxLength={2000}
          className="min-h-32"
        />
      </div>
      <SaveRow state={state} />
    </form>
  );
}
