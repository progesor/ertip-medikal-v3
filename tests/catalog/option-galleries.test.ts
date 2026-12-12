import test from "node:test";
import assert from "node:assert/strict";
import { optionGalleryIndex, validateGalleries, variantCover } from "../../src/lib/catalog/option-galleries";

const primary = { id: 1, url: "/frame.webp", mimeType: "image/webp", alt: "Frame", createdAt: "", updatedAt: "" };
const rows = [
  { primaryValue: "Mat", images: [primary, { ...primary, id: 2, url: "/detail.webp" }, primary] },
  { primaryValue: "Parlak", images: [{ ...primary, id: 3, url: "/gloss.webp" }] },
];
const config = {
  attributes: [{ name: "Yüzey", values: "Mat-Parlak" }, { name: "Boy", values: "Kısa-Uzun" }],
  galleryAttribute: "Yüzey", useOptionGalleries: true, galleryNote: "  Test  ", optionGalleries: rows,
};

test("arbitrary product finishes work without color controls, product identifiers or a required SKU", () => {
  const lookup = optionGalleryIndex(config, new Set());
  assert.ok(lookup);
  const group = lookup({ title: "Mat – Kısa" });
  assert.deepEqual(group?.images.map(i => i.url), ["/frame.webp", "/detail.webp"]);
  assert.equal(group?.note, "Test");
  assert.equal(group, lookup({ title: "Mat – Uzun" }));
  assert.equal(lookup({ title: "Mat", combinationKey: '[["Yüzey","Parlak"]]' })?.images[0].url, "/gloss.webp");
  assert.equal(optionGalleryIndex({ ...config, useOptionGalleries: false }, new Set()), undefined);
});

test("disabled, ambiguous, missing or private media cannot leak into another option", () => {
  const invalid = [primary.id, { ...primary, id: 5, mimeType: "video/mp4" }, { ...primary, url: "//external" }];
  const lookup = optionGalleryIndex({ ...config, optionGalleries: [
    ...rows, { primaryValue: "Mat", images: invalid },
  ] }, new Set(["1", "2"]));
  assert.ok(lookup);
  assert.equal(lookup({ title: "Mat – Kısa" }), undefined);
  assert.equal(lookup({ title: "Parlak – Kısa", isActive: false }), undefined);
  const pair = optionGalleryIndex({ ...config, galleryAttribute2: "Boy",
    optionGalleries: [{ ...rows[0], secondaryValue: "Uzun" }] }, new Set());
  assert.ok(pair);
  assert.equal(pair({ title: "Mat" }), undefined);
  assert.equal(pair({ title: "Mat – Kısa" }), undefined);
  assert.equal(pair({ title: "Mat – Uzun" })?.values.join("/"), "Mat/Uzun");
});

test("publication rejects repeated pairs, missing photos and stale option names, but permits switching off", () => {
  assert.equal(validateGalleries(rows, config), true);
  assert.equal(validateGalleries([], { ...config, useOptionGalleries: false }), true);
  assert.match(String(validateGalleries([rows[0], rows[0]], config)), /tekrarlandı/);
  assert.match(String(validateGalleries(rows, { ...config, galleryAttribute2: "Yüzey" })), /farklı/);
  assert.match(String(validateGalleries(rows, { ...config, galleryAttribute2: "Boy" })), /satır/);
  assert.match(String(validateGalleries([{ ...rows[0], images: [] }], config)), /fotoğraf/);
  assert.match(String(validateGalleries(rows, { ...config, galleryAttribute: "Ton" })), /özellik/);
});

test("an exact SKU uses its own photo when no option gallery is assigned", () => {
  const a = { id: "a", title: "Mat – Kısa", sku: "A-1", variantImages: [{ image: primary }] };
  const b = { id: "b", title: "Parlak – Uzun", sku: "B-2", variantImages: [
    { image: { ...primary, id: 5, url: "/variant.webp" } },
  ] };
  const ordinary = { ...config, variants: [a, b], useOptionGalleries: false };
  const none = new Set<string>();
  assert.equal(variantCover(ordinary, b, none)?.url, "/variant.webp");
  assert.equal(variantCover({ ...ordinary, useOptionGalleries: true }, b, none)?.url, "/gloss.webp");
  assert.equal(variantCover(ordinary, b, new Set(["5"])), undefined);
  assert.equal(variantCover(ordinary, { ...b, id: "old" }, none), undefined);
  assert.equal(variantCover({ ...ordinary, variants: [a, { ...b, isActive: false }] }, b, none), undefined);
  assert.equal(variantCover({ ...ordinary, variants: [b, b] }, { sku: "B-2" }, none), undefined);
});
