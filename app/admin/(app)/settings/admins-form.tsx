"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Check, Loader2, Save, Trash2, UserPlus } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/app/components/ui/button";
import { FormError, Input, Label } from "@/app/components/ui/field";
import type { AdminActionState } from "../bookings/actions";
import { addAdmin, removeAdmin, saveOwnAlerts } from "./actions";

function SubmitButton({ label, icon }: { label: string; icon: "add" | "save" }) {
  const { pending } = useFormStatus();
  const Icon = icon === "add" ? UserPlus : Save;
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(buttonVariants({ variant: "primary", size: "md" }))}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : <Icon className="size-4" />}
      {label}
    </button>
  );
}

export function AddAdminForm() {
  const [state, formAction] = useActionState<AdminActionState, FormData>(addAdmin, {});

  return (
    <details className="group">
      <summary
        className={cn(
          buttonVariants({ variant: "outline", size: "md" }),
          "cursor-pointer list-none"
        )}
      >
        <UserPlus className="size-4" />
        Add admin
      </summary>
      <form action={formAction} className="mt-5 space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="adminFirstName">First name</Label>
          <Input id="adminFirstName" name="firstName" required maxLength={100} autoComplete="off" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="adminLastName">Last name</Label>
          <Input id="adminLastName" name="lastName" required maxLength={100} autoComplete="off" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="adminEmail">Email</Label>
          <Input
            id="adminEmail"
            name="email"
            type="email"
            required
            maxLength={200}
            autoComplete="off"
          />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <SubmitButton label="Add" icon="add" />
          {state.ok ? (
            <p className="inline-flex items-center gap-1.5 text-sm font-medium text-pine-700">
              <Check className="size-4" />
              Added
            </p>
          ) : null}
        </div>
        <FormError message={state.error} />
      </form>
    </details>
  );
}

export function RemoveAdminForm({ id, name }: { id: string; name: string }) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(removeAdmin, {});

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Remove ${name}? They will be signed out.`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className={cn(buttonVariants({ variant: "outline", size: "md" }))}
      >
        <Trash2 className="size-4" />
        Remove
      </button>
      <FormError message={state.error} />
    </form>
  );
}

export function OwnAlertsForm({
  alertEmail,
  alertsOn,
}: {
  alertEmail: string;
  alertsOn: boolean;
}) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(saveOwnAlerts, {});

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-1.5">
        <Label htmlFor="alertEmail">Your alert email</Label>
        <Input
          id="alertEmail"
          name="alertEmail"
          type="email"
          defaultValue={alertEmail}
          maxLength={200}
        />
      </div>
      <label className="flex min-h-11 items-center gap-3 text-sm font-medium text-blue-900">
        <input
          type="checkbox"
          name="alertsOn"
          defaultChecked={alertsOn}
          className="size-5"
        />
        Send me alerts
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <SubmitButton label="Save" icon="save" />
        {state.ok ? (
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-pine-700">
            <Check className="size-4" />
            Saved
          </p>
        ) : null}
      </div>
      <FormError message={state.error} />
    </form>
  );
}
