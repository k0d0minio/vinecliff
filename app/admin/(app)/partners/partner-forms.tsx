"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Save, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/app/components/ui/button";
import { FormError, Input, Label } from "@/app/components/ui/field";
import type { Partner } from "@/lib/db/schema";
import type { AdminActionState } from "../bookings/actions";
import { removePartner, savePartner } from "./actions";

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

// One form for adding and for editing: `partner` is set only when editing.
export function PartnerForm({ partner }: { partner?: Partner }) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(savePartner, {});
  const key = partner?.id ?? "new";
  return (
    <form action={formAction} className="space-y-4">
      {partner ? <input type="hidden" name="id" value={partner.id} /> : null}
      <div className="space-y-1.5">
        <Label htmlFor={`name-${key}`}>Name</Label>
        <Input id={`name-${key}`} name="name" defaultValue={partner?.name ?? ""} required maxLength={120} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`line-${key}`}>Line</Label>
        <Input id={`line-${key}`} name="line" defaultValue={partner?.line ?? ""} maxLength={300} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`link-${key}`}>Link</Label>
        <Input id={`link-${key}`} name="link" type="url" placeholder="https://" defaultValue={partner?.link ?? ""} required maxLength={500} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`picture-${key}`}>Picture address</Label>
        <Input id={`picture-${key}`} name="picture" type="url" placeholder="https://" defaultValue={partner?.picture ?? ""} maxLength={500} />
      </div>
      <SubmitButton />
      {state.ok ? <p className="text-sm font-medium text-blue">Saved</p> : null}
      <FormError message={state.error} />
    </form>
  );
}

export function RemovePartnerForm({ id, name }: { id: string; name: string }) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(removePartner, {});
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm(`Remove ${name}?`)) event.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button type="submit" className={cn(buttonVariants({ variant: "outline", size: "md" }))}>
        <Trash2 className="size-4" />
        Remove
      </button>
      <FormError message={state.error} />
    </form>
  );
}
