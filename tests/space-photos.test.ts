// Tests for a space's photos: upload checks, last-photo guard, admin-only.
// Run with: npm test
import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_PHOTO_BYTES,
  addPhoto,
  movePhoto,
  moveId,
  removePhoto,
  type PhotoDeps,
  type PhotoRow,
} from "../lib/space-photos";

function fakeDeps(options: { admin: boolean; photos: PhotoRow[] }) {
  const calls = { put: 0, add: 0, remove: 0, setOrder: 0, del: 0 };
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
      put: async () => {
        calls.put++;
        return "https://x.public.blob.vercel-storage.com/a.jpg";
      },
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

const input = (f: File | null) => ({ spaceId: "s", folder: "spaces/s", file: f, alt: "Alt" });

describe("upload checks (line 7)", () => {
  it("saves a jpg, png or webp under 10 MB", async () => {
    for (const type of ["image/jpeg", "image/png", "image/webp"]) {
      const { deps, calls } = fakeDeps({ admin: true, photos: two });
      const result = await addPhoto(deps, input(file(type, 1000)));
      assert.deepEqual(result, { ok: true });
      assert.equal(calls.add, 1);
    }
  });

  it("refuses a file that is not an image and saves nothing", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: two });
    const result = await addPhoto(deps, input(file("application/pdf", 1000)));
    assert.equal(result.ok, false);
    assert.equal(calls.put, 0);
    assert.equal(calls.add, 0);
  });

  it("refuses a photo over 10 MB and saves nothing", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: two });
    const result = await addPhoto(deps, input(file("image/jpeg", MAX_PHOTO_BYTES + 1)));
    assert.equal(result.ok, false);
    assert.equal(calls.put, 0);
    assert.equal(calls.add, 0);
  });

  it("refuses when no file was chosen", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: two });
    assert.equal((await addPhoto(deps, input(null))).ok, false);
    assert.equal(calls.add, 0);
  });

  it("saves nothing when the storage upload fails", async () => {
    const { deps, calls } = fakeDeps({ admin: true, photos: two });
    deps.storage.put = async () => {
      throw new Error("blob down");
    };
    const result = await addPhoto(deps, input(file("image/jpeg", 1000)));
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
      await addPhoto(deps, input(file("image/jpeg", 1000))),
      await movePhoto(deps, { spaceId: "s", photoId: "b", direction: "up" }),
      await removePhoto(deps, { spaceId: "s", photoId: "b" }),
    ];
    for (const r of results) assert.equal(r.ok, false);
    assert.deepEqual(calls, { put: 0, add: 0, remove: 0, setOrder: 0, del: 0 });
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
