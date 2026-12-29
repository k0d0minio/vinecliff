// Tests for a space's photos: upload checks, last-photo guard, admin-only.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_PHOTO_BYTES,
  PHOTO_UPLOAD_RULES,
  addPhoto,
  validatePhotoFile,
  movePhoto,
  moveId,
  removePhoto,
  type PhotoDeps,
  type PhotoRow,
} from "../lib/space-photos";

function fakeDeps(options: { admin: boolean; photos: PhotoRow[] }) {
  const calls = { add: 0, remove: 0, setOrder: 0, del: 0 };
  const photos = [...options.photos];
  const deps: PhotoDeps = {
    requireAdmin: async () => {
      if (!options.admin) throw new Error("Unauthorized");
    },
    store: {
      list: async () => [...photos],
      add: async (_s, url, alt, position) => {
        calls.add++;
        photos.push({ id: `new${calls.add}`, url, alt, position });
      },
      setOrder: async () => {
        calls.setOrder++;
      },
      setAlt: async () => undefined,
      remove: async (id) => {
        calls.remove++;
        photos.splice(photos.findIndex((p) => p.id === id), 1);
      },
    },
    storage: {
      del: async () => {
        calls.del++;
      },
    },
  };
  return { deps, calls };
}

const two: PhotoRow[] = [
  { id: "a", url: "/img/a.jpg", alt: "A", position: 0 },
  { id: "b", url: "/img/b.jpg", alt: "B", position: 1 },
];

function file(type: string, size: number): File {
  const f = new File(["x"], "p.jpg", { type });
  Object.defineProperty(f, "size", { value: size });
  return f;
}

const URL_OK = "https://x.public.blob.vercel-storage.com/a.jpg";
const input = { spaceId: "s", url: URL_OK, alt: "Alt" };

describe("upload checks (line 7)", () => {
  it("accepts a jpg, png or webp under 10 MB", () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      assert.equal(validatePhotoFile(file(type, 1000)), null);
    }
    assert.equal(validatePhotoFile(file("image/jpeg", MAX_PHOTO_BYTES)), null);
  });

  it("refuses a file that is not an image with a plain message", () => {
    assert.match(validatePhotoFile(file("application/pdf", 1000)) ?? "", /not a photo/);
  });

  it("refuses a photo over 10 MB with a plain message", () => {
    assert.match(validatePhotoFile(file("image/jpeg", MAX_PHOTO_BYTES + 1)) ?? "", /over 10 MB/);
  });

  it("refuses when no file was chosen", () => {
    assert.notEqual(validatePhotoFile(null), null);
  });

  it("the token route allows only jpg, png, webp up to 10 MB", () => {
    assert.deepEqual(PHOTO_UPLOAD_RULES.allowedContentTypes, [
      "image/jpeg",
      "image/png",
      "image/webp",
    ]);
    assert.equal(PHOTO_UPLOAD_RULES.maximumSizeInBytes, 10 * 1024 * 1024);
  });

  it("saves the photo row from the uploaded url, at the end", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: two });
    assert.deepEqual(await addPhoto(deps, input), { ok: true });
    assert.equal(calls.add, 1);
  });

  it("saves nothing for a url that is not https", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: two });
    const result = await addPhoto(deps, { ...input, url: "javascript:alert(1)" });
    assert.equal(result.ok, false);
    assert.equal(calls.add, 0);
  });
});

describe("last photo (line 8)", () => {
  it("refuses to remove the only photo", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: [two[0]] });
    const result = await removePhoto(deps, { spaceId: "s", photoId: "a" });
    assert.equal(result.ok, false);
    assert.equal(calls.remove, 0);
    assert.equal(calls.del, 0);
  });

  it("removes one of several photos", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: two });
    const result = await removePhoto(deps, { spaceId: "s", photoId: "b" });
    assert.deepEqual(result, { ok: true });
    assert.equal(calls.remove, 1);
  });
});

describe("admin only (line 9)", () => {
  it("refuses upload, reorder and remove for a visitor who is not admin", async () => {
    const { deps, calls } = fakeDeps({ admin: false, photos: two });
    const results = [
      await addPhoto(deps, input),
      await movePhoto(deps, { spaceId: "s", photoId: "b", direction: "up" }),
      await removePhoto(deps, { spaceId: "s", photoId: "b" }),
    ];
    for (const r of results) assert.equal(r.ok, false);
    assert.deepEqual(calls, { add: 0, remove: 0, setOrder: 0, del: 0 });
  });
});

describe("order", () => {
  it("moves a photo one place up or down and stops at the ends", () => {
    assert.deepEqual(moveId(["a", "b", "c"], "c", "up"), ["a", "c", "b"]);
    assert.deepEqual(moveId(["a", "b", "c"], "a", "down"), ["b", "a", "c"]);
    assert.deepEqual(moveId(["a", "b", "c"], "a", "up"), ["a", "b", "c"]);
    assert.deepEqual(moveId(["a", "b", "c"], "c", "down"), ["a", "b", "c"]);
  });
});
