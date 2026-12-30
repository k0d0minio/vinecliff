"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { regionalEvents } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/require-admin";
import { checkEvent } from "@/lib/regional";
import type { AdminActionState } from "../bookings/actions";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function revalidate() {
  revalidatePath("/admin/regional-events");
  revalidatePath("/around-us");
}

// Adds an event, or edits the one named by `id`.
export async function saveEvent(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const checked = checkEvent({
      title: field(formData, "title"),
      startDate: field(formData, "startDate"),
      endDate: field(formData, "endDate"),
      place: field(formData, "place"),
      link: field(formData, "link"),
    });
    if (!checked.ok) return { error: checked.error };

    const id = field(formData, "id");
    if (id) {
      await db.update(regionalEvents).set(checked.value).where(eq(regionalEvents.id, id));
    } else {
      await db.insert(regionalEvents).values(checked.value);
    }
    revalidate();
    return { ok: true };
  } catch (error) {
    console.error("Regional event save failed:", error);
    return { error: "Could not save — please try again." };
  }
}

export async function removeEvent(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    await db.delete(regionalEvents).where(eq(regionalEvents.id, field(formData, "id")));
    revalidate();
    return { ok: true };
  } catch (error) {
    console.error("Regional event remove failed:", error);
    return { error: "Could not remove — please try again." };
  }
}
