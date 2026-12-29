"use server";

import { revalidatePath } from "next/cache";
import { asc, eq } from "drizzle-orm";
import { del, put } from "@vercel/blob";
import { db } from "@/lib/db";
import { spacePhotos, spaces } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  addPhoto,
  changeAlt,
  movePhoto,
  removePhoto,
  type PhotoDeps,
  type PhotoResult,
} from "@/lib/space-photos";
import type { AdminActionState } from "../bookings/actions";

function text(formData: FormData, name: string, maxLength = 4000): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function parseMoney(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/[^0-9.]/g, "");
  if (!cleaned) return null;
  const dollars = Number.parseFloat(cleaned);
  if (!Number.isFinite(dollars) || dollars < 0) return null;
  return Math.round(dollars * 100);
}

function parseIntField(raw: string, fallback: number, min: number, max: number): number {
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export async function updateSpace(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  try {
    await requireAdmin();
    const id = text(formData, "spaceId", 40);
    const [existing] = await db.select().from(spaces).where(eq(spaces.id, id)).limit(1);
    if (!existing) return { error: "Space not found." };

    const name = text(formData, "name", 120);
    const kind = text(formData, "kind", 120);
    const age = text(formData, "age", 120);
    const blurb = text(formData, "blurb", 600);
    const description = text(formData, "description", 6000);
    if (!name || !kind || !age || !blurb || !description) {
      return { error: "Name, tagline, heritage note, summary and description are all needed." };
    }

    const features = text(formData, "features", 2000)
      .split("\n")
      .map((f) => f.trim())
      .filter(Boolean)
      .slice(0, 12);

    const nightlyRateCents = parseMoney(text(formData, "nightlyRate", 20));
    if (nightlyRateCents === null || nightlyRateCents <= 0) {
      return { error: "The per-night/per-day rate needs to be a positive amount." };
    }
    const weeklyRateCents = parseMoney(text(formData, "weeklyRate", 20));
    const cleaningFeeCents = parseMoney(text(formData, "cleaningFee", 20)) ?? 0;

    await db
      .update(spaces)
      .set({
        name,
        kind,
        age,
        blurb,
        description,
        features,
        nightlyRateCents,
        weeklyRateCents,
        cleaningFeeCents,
        minNights: parseIntField(text(formData, "minNights", 4), existing.minNights, 1, 60),
        maxGuests: parseIntField(text(formData, "maxGuests", 4), existing.maxGuests, 1, 1000),
        bufferDays: parseIntField(text(formData, "bufferDays", 4), existing.bufferDays, 0, 14),
        minLeadDays: parseIntField(text(formData, "minLeadDays", 4), existing.minLeadDays, 0, 365),
        maxHorizonMonths: parseIntField(
          text(formData, "maxHorizonMonths", 4),
          existing.maxHorizonMonths,
          1,
          36
        ),
        sortOrder: parseIntField(text(formData, "sortOrder", 4), existing.sortOrder, 0, 99),
        isEvent: formData.get("isEvent") === "on",
        blocksEstate: formData.get("blocksEstate") === "on",
        active: formData.get("active") === "on",
        approveByHand: formData.get("approveByHand") === "on",
      })
      .where(eq(spaces.id, id));

    // The landing page is statically revalidated; space pages are dynamic.
    revalidatePath("/");
    revalidatePath(`/spaces/${existing.slug}`);
    revalidatePath("/admin/spaces");
    revalidatePath(`/admin/spaces/${id}`);
    return { ok: true };
  } catch (error) {
    console.error("Space update failed:", error);
    return { error: "Could not save the space — please try again." };
  }
}

// ---------------------------------------------------------------------------
// Photos
// ---------------------------------------------------------------------------

const photoDeps: PhotoDeps = {
  requireAdmin,
  store: {
    list: (spaceId) =>
      db
        .select({
          id: spacePhotos.id,
          url: spacePhotos.url,
          alt: spacePhotos.alt,
          position: spacePhotos.position,
        })
        .from(spacePhotos)
        .where(eq(spacePhotos.spaceId, spaceId))
        .orderBy(asc(spacePhotos.position), asc(spacePhotos.createdAt)),
    add: async (spaceId, url, alt, position) => {
      await db.insert(spacePhotos).values({ spaceId, url, alt, position });
    },
    setOrder: async (_spaceId, ids) => {
      for (const [position, id] of ids.entries()) {
        await db.update(spacePhotos).set({ position }).where(eq(spacePhotos.id, id));
      }
    },
    setAlt: async (photoId, alt) => {
      await db.update(spacePhotos).set({ alt }).where(eq(spacePhotos.id, photoId));
    },
    remove: async (photoId) => {
      await db.delete(spacePhotos).where(eq(spacePhotos.id, photoId));
    },
  },
  storage: {
    put: async (file, folder) => {
      const blob = await put(`${folder}/${file.name}`, file, {
        access: "public",
        addRandomSuffix: true,
        token: process.env.BLOB_READ_WRITE_TOKEN,
      });
      return blob.url;
    },
    del: (url) => del(url, { token: process.env.BLOB_READ_WRITE_TOKEN }),
  },
};

async function finishPhotoChange(
  spaceId: string,
  result: PhotoResult
): Promise<AdminActionState> {
  if (!result.ok) return { error: result.error };
  const [space] = await db
    .select({ slug: spaces.slug })
    .from(spaces)
    .where(eq(spaces.id, spaceId))
    .limit(1);
  revalidatePath("/");
  if (space) revalidatePath(`/spaces/${space.slug}`);
  revalidatePath(`/admin/spaces/${spaceId}`);
  return { ok: true };
}

export async function uploadSpacePhoto(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const spaceId = text(formData, "spaceId", 40);
  const file = formData.get("photo");
  const [space] = await db
    .select({ slug: spaces.slug, name: spaces.name })
    .from(spaces)
    .where(eq(spaces.id, spaceId))
    .limit(1)
    .catch(() => []);
  const result = await addPhoto(photoDeps, {
    spaceId,
    folder: `spaces/${space?.slug ?? "unknown"}`,
    file: file instanceof File ? file : null,
    alt: text(formData, "alt", 200) || space?.name || "",
  });
  return finishPhotoChange(spaceId, result);
}

export async function moveSpacePhoto(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const spaceId = text(formData, "spaceId", 40);
  const result = await movePhoto(photoDeps, {
    spaceId,
    photoId: text(formData, "photoId", 40),
    direction: text(formData, "direction", 4) === "up" ? "up" : "down",
  });
  return finishPhotoChange(spaceId, result);
}

export async function removeSpacePhoto(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const spaceId = text(formData, "spaceId", 40);
  const result = await removePhoto(photoDeps, {
    spaceId,
    photoId: text(formData, "photoId", 40),
  });
  return finishPhotoChange(spaceId, result);
}

export async function updateSpacePhotoAlt(
  _previous: AdminActionState,
  formData: FormData
): Promise<AdminActionState> {
  const spaceId = text(formData, "spaceId", 40);
  const result = await changeAlt(photoDeps, {
    photoId: text(formData, "photoId", 40),
    alt: text(formData, "alt", 200),
  });
  return finishPhotoChange(spaceId, result);
}
