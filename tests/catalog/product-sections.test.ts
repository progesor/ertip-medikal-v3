import { test } from "node:test";
import assert from "node:assert/strict";
import type { Media, Product } from "../../src/payload-types";
import { visibleAccessories, visibleDrawings } from "../../src/lib/catalog/product-sections";

test("accessories are opt-in, localized, published, unique, ordered and never self-referential", () => {
  const parent = { id: 1, title: "Instrument", slug: "instrument", _status: "published" } as Product;
  const first = { ...parent, id: 2, slug: "cable" };
  const second = { ...parent, id: 3, slug: "head" };
  const accessories: Product["accessories"] = [
    6, parent, second, { ...first, title: " " }, { ...first, slug: "" },
    { ...first, _status: "draft" }, second, first,
  ];
  assert.deepEqual(visibleAccessories({ ...parent, accessories }), []);
  assert.deepEqual(visibleAccessories({ ...parent, accessories, showAccessories: true }), [second, first]);
});

test("technical drawing shortcut needs a visible row and a public image", () => {
  const image = { id: 7, mimeType: "image/webp", url: "/api/media/file/drawing.webp" } as Media;
  const row = { image, title: "Panel" };
  const product = { visualGuides: [
    { ...row, enabled: false }, { ...row, title: "" }, { ...row, image: 1 },
    { ...row, image: { ...image, mimeType: "application/pdf" } }, row,
  ] };
  assert.deepEqual(visibleDrawings(product, new Set()), [row]);
  assert.deepEqual(visibleDrawings(product, new Set(["7"])), []);
});
