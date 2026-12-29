"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { partners } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/require-admin";
import { checkPartner } from "@/lib/regional";
import type { AdminActionState } from "../bookings/actions";

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function revalidate() {
  revalidatePath("/admin/partners");
  revalidatePath("/around-us");
}

// Adds a partner, or edits the one named by `id`.
export async function savePartner(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const checked = checkPartner({
      name: field(formData, "name"),
      line: field(formData, "line"),
      link: field(formData, "link"),
      picture: field(formData, "picture"),
    });
    if (!checked.ok) return { error: checked.error };

    const id = field(formData, "id");
    if (id) {
      await db.update(partners).set(checked.value).where(eq(partners.id, id));
    } else {
      await db.insert(partners).values(checked.value);
    }
    revalidate();
    return { ok: true };
  } catch (error) {
    console.error("Partner save failed:", error);
    return { error: "Could not save — please try again." };
  }
}

export async function removePartner(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    await db.delete(partners).where(eq(partners.id, field(formData, "id")));
    revalidate();
    return { ok: true };
  } catch (error) {
    console.error("Partner remove failed:", error);
    return { error: "Could not remove — please try again." };
  }
}
