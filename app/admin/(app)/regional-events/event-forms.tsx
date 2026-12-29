"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Loader2, Save, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/app/components/ui/button";
import { FormError, Input, Label } from "@/app/components/ui/field";
import type { RegionalEvent } from "@/lib/db/schema";
import type { AdminActionState } from "../bookings/actions";
import { removeEvent, saveEvent } from "./actions";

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

// One form for adding and for editing: `event` is set only when editing.
export function EventForm({ event }: { event?: RegionalEvent }) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(saveEvent, {});
  const key = event?.id ?? "new";
  return (
    <form action={formAction} className="space-y-4">
      {event ? <input type="hidden" name="id" value={event.id} /> : null}
      <div className="space-y-1.5">
        <Label htmlFor={`title-${key}`}>Title</Label>
        <Input id={`title-${key}`} name="title" defaultValue={event?.title ?? ""} required maxLength={120} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor={`start-${key}`}>Start date</Label>
          <Input id={`start-${key}`} name="startDate" type="date" defaultValue={event?.startDate ?? ""} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor={`end-${key}`}>End date</Label>
          <Input id={`end-${key}`} name="endDate" type="date" defaultValue={event?.endDate ?? ""} />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`place-${key}`}>Place</Label>
        <Input id={`place-${key}`} name="place" defaultValue={event?.place ?? ""} maxLength={300} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor={`link-${key}`}>Link</Label>
        <Input id={`link-${key}`} name="link" type="url" placeholder="https://" defaultValue={event?.link ?? ""} maxLength={500} />
      </div>
      <SubmitButton />
      {state.ok ? <p className="text-sm font-medium text-blue">Saved</p> : null}
      <FormError message={state.error} />
    </form>
  );
}

export function RemoveEventForm({ id, title }: { id: string; title: string }) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(removeEvent, {});
  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        if (!window.confirm(`Remove ${title}?`)) e.preventDefault();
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
