"use client";

import { useActionState, useRef } from "react";
import { useFormStatus } from "react-dom";
import Image from "next/image";
import { ArrowDown, ArrowUp, Loader2, Trash2, Upload } from "lucide-react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/app/components/ui/button";
import { FormError, Input, Label } from "@/app/components/ui/field";
import type { AdminActionState } from "../../bookings/actions";
import {
  moveSpacePhoto,
  removeSpacePhoto,
  updateSpacePhotoAlt,
  uploadSpacePhoto,
} from "../actions";

export type PhotoItem = { id: string; url: string; alt: string };

function Pending({ children }: { children: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
    >
      {pending ? <Loader2 className="size-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

function UploadForm({ spaceId, spaceName }: { spaceId: string; spaceName: string }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, action] = useActionState<AdminActionState, FormData>(
    async (previous, formData) => {
      const next = await uploadSpacePhoto(previous, formData);
      if (next.ok) formRef.current?.reset();
      return next;
    },
    {}
  );
  return (
    <form ref={formRef} action={action} className="space-y-3 border-t border-pine-100 pt-5">
      <input type="hidden" name="spaceId" value={spaceId} />
      <div className="space-y-1.5">
        <Label htmlFor="photo">Add a photo (jpg, png or webp, up to 10 MB)</Label>
        <input
          id="photo"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          className="block w-full text-sm text-ink-soft"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="photo-alt">Short description of the photo</Label>
        <Input id="photo-alt" name="alt" defaultValue={spaceName} maxLength={200} />
      </div>
      <div className="flex items-center gap-3">
        <Pending>
          <Upload className="size-4" />
          Upload
        </Pending>
      </div>
      <FormError message={state.error} />
    </form>
  );
}

function ActionButton({
  action,
  fields,
  label,
  icon,
  disabled,
  confirmText,
}: {
  action: (previous: AdminActionState, formData: FormData) => Promise<AdminActionState>;
  fields: Record<string, string>;
  label: string;
  icon: React.ReactNode;
  disabled?: boolean;
  confirmText?: string;
}) {
  const [state, formAction] = useActionState<AdminActionState, FormData>(action, {});
  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirmText && !window.confirm(confirmText)) event.preventDefault();
      }}
      className="inline-flex flex-col"
    >
      {Object.entries(fields).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <button
        type="submit"
        disabled={disabled}
        className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
      >
        {icon}
        {label}
      </button>
      <FormError message={state.error} />
    </form>
  );
}

function AltForm({ spaceId, photo }: { spaceId: string; photo: PhotoItem }) {
  const [state, action] = useActionState<AdminActionState, FormData>(updateSpacePhotoAlt, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-2">
      <input type="hidden" name="spaceId" value={spaceId} />
      <input type="hidden" name="photoId" value={photo.id} />
      <Input
        name="alt"
        aria-label="Short description of the photo"
        defaultValue={photo.alt}
        maxLength={200}
        required
        className="min-w-0 flex-1"
      />
      <Pending>Save</Pending>
      <FormError message={state.error} />
    </form>
  );
}

export function PhotoManager({
  spaceId,
  spaceName,
  photos,
}: {
  spaceId: string;
  spaceName: string;
  photos: PhotoItem[];
}) {
  return (
    <div className="space-y-5">
      <h2 className="font-display text-lg text-ink">Photos</h2>
      <p className="text-sm text-ink-soft">The first photo is the main one.</p>
      <ul className="space-y-4">
        {photos.map((photo, index) => (
          <li key={photo.id} className="space-y-3 rounded-xl border border-pine-100 p-3">
            <div className="flex items-start gap-3">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg bg-cream">
                <Image src={photo.url} alt={photo.alt} fill sizes="112px" className="object-cover" />
              </div>
              <div className="flex flex-wrap gap-2">
                <ActionButton
                  action={moveSpacePhoto}
                  fields={{ spaceId, photoId: photo.id, direction: "up" }}
                  label="Up"
                  icon={<ArrowUp className="size-4" />}
                  disabled={index === 0}
                />
                <ActionButton
                  action={moveSpacePhoto}
                  fields={{ spaceId, photoId: photo.id, direction: "down" }}
                  label="Down"
                  icon={<ArrowDown className="size-4" />}
                  disabled={index === photos.length - 1}
                />
                <ActionButton
                  action={removeSpacePhoto}
                  fields={{ spaceId, photoId: photo.id }}
                  label="Remove"
                  icon={<Trash2 className="size-4" />}
                  confirmText="Remove this photo from the site?"
                />
              </div>
            </div>
            <AltForm spaceId={spaceId} photo={photo} />
          </li>
        ))}
      </ul>
      <UploadForm spaceId={spaceId} spaceName={spaceName} />
    </div>
  );
}
