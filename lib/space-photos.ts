// Rules for a space's photos: what may be uploaded, who may change them, and
// the add / move / remove steps. Storage and the database are passed in, so
// the rules run (and are tested) without either.

export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** What the upload-token route lets the browser send straight to storage. */
export const PHOTO_UPLOAD_RULES = {
  allowedContentTypes: [...PHOTO_TYPES],
  maximumSizeInBytes: MAX_PHOTO_BYTES,
  addRandomSuffix: true,
};

export type PhotoFileInfo = { type: string; size: number };

export type PhotoRow = { id: string; url: string; alt: string; position: number };

export type PhotoResult = { ok: true } | { ok: false; error: string };

/** A plain message when the file may not be uploaded, else null. */
export function validatePhotoFile(file: PhotoFileInfo | null): string | null {
  if (!file || file.size === 0) return "Choose a photo to upload.";
  if (!(PHOTO_TYPES as readonly string[]).includes(file.type)) {
    return "That file is not a photo. Use a jpg, png or webp image.";
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return "That photo is over 10 MB. Choose a smaller one.";
  }
  return null;
}

/** The last photo of a space stays, so a page never has no hero. */
export function removalRefusal(photoCount: number): string | null {
  return photoCount <= 1
    ? "This is the only photo. Add another before removing it."
    : null;
}

/** The ids in their new order after moving `id` one place; same list if it cannot move. */
export function moveId(ids: string[], id: string, direction: "up" | "down"): string[] {
  const from = ids.indexOf(id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from < 0 || to < 0 || to >= ids.length) return ids;
  const next = [...ids];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
}

export type PhotoStore = {
  list(spaceId: string): Promise<PhotoRow[]>;
  add(spaceId: string, url: string, alt: string, position: number): Promise<void>;
  setOrder(spaceId: string, ids: string[]): Promise<void>;
  setAlt(photoId: string, alt: string): Promise<void>;
  remove(photoId: string): Promise<void>;
};

export type PhotoDeps = {
  /** Throws when the caller is not a signed-in admin. */
  requireAdmin(): Promise<unknown>;
  store: PhotoStore;
  storage: {
    del(url: string): Promise<void>;
  };
};

const NOT_ADMIN = "Please sign in as admin to change photos.";
const FAILED = "Something went wrong. Nothing was saved. Please try again.";

async function guarded(
  deps: PhotoDeps,
  run: () => Promise<PhotoResult>
): Promise<PhotoResult> {
  try {
    await deps.requireAdmin();
  } catch {
    return { ok: false, error: NOT_ADMIN };
  }
  try {
    return await run();
  } catch (error) {
    console.error("Space photo change failed:", error);
    return { ok: false, error: FAILED };
  }
}

/** Saves a photo the browser already uploaded to storage (the file never passes through here). */
export function addPhoto(
  deps: PhotoDeps,
  input: { spaceId: string; url: string; alt: string }
): Promise<PhotoResult> {
  return guarded(deps, async () => {
    if (!input.url.startsWith("https://")) return { ok: false, error: FAILED };
    const photos = await deps.store.list(input.spaceId);
    await deps.store.add(input.spaceId, input.url, input.alt, photos.length);
    return { ok: true };
  });
}

export function movePhoto(
  deps: PhotoDeps,
  input: { spaceId: string; photoId: string; direction: "up" | "down" }
): Promise<PhotoResult> {
  return guarded(deps, async () => {
    const ids = (await deps.store.list(input.spaceId)).map((p) => p.id);
    await deps.store.setOrder(input.spaceId, moveId(ids, input.photoId, input.direction));
    return { ok: true };
  });
}

export function removePhoto(
  deps: PhotoDeps,
  input: { spaceId: string; photoId: string }
): Promise<PhotoResult> {
  return guarded(deps, async () => {
    const photos = await deps.store.list(input.spaceId);
    const photo = photos.find((p) => p.id === input.photoId);
    if (!photo) return { ok: false, error: "That photo is already gone." };
    const refusal = removalRefusal(photos.length);
    if (refusal) return { ok: false, error: refusal };
    await deps.store.remove(photo.id);
    await deps.store.setOrder(
      input.spaceId,
      photos.filter((p) => p.id !== photo.id).map((p) => p.id)
    );
    await deps.storage.del(photo.url).catch(() => undefined);
    return { ok: true };
  });
}

export function changeAlt(
  deps: PhotoDeps,
  input: { photoId: string; alt: string }
): Promise<PhotoResult> {
  return guarded(deps, async () => {
    const alt = input.alt.trim();
    if (!alt) return { ok: false, error: "Describe the photo in a few words." };
    await deps.store.setAlt(input.photoId, alt);
    return { ok: true };
  });
}
