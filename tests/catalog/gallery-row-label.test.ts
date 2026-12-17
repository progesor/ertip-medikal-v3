import assert from "node:assert/strict";
import test from "node:test";
import { galleryRowLabel } from "../../src/lib/admin/galleryRowLabel";

test("a gallery row stays usable while its image is cleared and replaced", () => {
  const label = (image: Parameters<typeof galleryRowLabel>[0]) => galleryRowLabel(image, 1);
  assert.equal(label({ alt: "Önden görünüm", filename: "on.webp" }), "Önden görünüm");
  assert.equal(label(null), "Galeri görseli 2");
  assert.equal(label(42), "Galeri görseli 2");
  assert.equal(label({ alt: "  ", filename: "yeni.webp" }), "yeni.webp");
  assert.equal(label({ alt: "Yeni görsel" }), "Yeni görsel");
});

test("a new or unnamed gallery row gets a numbered label", () => {
  assert.equal(galleryRowLabel(undefined), "Galeri görseli 1");
  assert.equal(galleryRowLabel({ filename: null }, 3), "Galeri görseli 4");
});
