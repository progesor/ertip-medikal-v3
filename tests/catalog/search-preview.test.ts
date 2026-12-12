import test from "node:test";
import assert from "node:assert/strict";
import { searchProducts } from "../../src/lib/catalog/quick-search";
import { catalogSelection } from "../../src/lib/catalog/selection";

const chair = { title: "Comfort Saç Ekim Koltuğu", variants: [{ sku: "CV-14", title: "Mavi" }] };
const other = { title: "Koltuk", sku: "CV-140", variants: [{ sku: "ZZ-1", isActive: false }] };
const stool = { title: "Tabure", variants: [{ sku: "ST", id: "a" }, { sku: "ST", id: "b" }] };
const all = [other, chair, stool];

test("Turkish letters, partial names and reordered words work in search", () => {
  for (const query of ["sac ekim", "KOLTUGU SAC", "Saç Ekim", "mavi"]) {
    assert.deepEqual(searchProducts(all, query), [chair]);
  }
  assert.deepEqual(searchProducts(all, "zzz"), []);
  assert.deepEqual(searchProducts(all, "ZZ-1"), []);
  assert.deepEqual(searchProducts(all, "  "), []);
});
test("only unambiguous catalog codes open a specific option", () => {
  assert.deepEqual(searchProducts(all, " cv-14 "), [chair]);
  assert.equal(catalogSelection(chair, "cv-14").params.toString(), "sku=CV-14");
  assert.equal(catalogSelection(chair, "cv-1").params.size, 0);
  assert.equal(catalogSelection(stool, "ST").params.toString(), "sku=ST&tab=variants");
  const model = { title: "Model", variants: [{ sku: "110-094-XS-303" }] };
  assert.equal(catalogSelection(model, "110-094").params.get("sku"), "110-094-XS-303");
});
test("customer vocabulary also finds products sold under a model name", () => {
  const catalog = [
    { title: "Comfort VIP Medikal Koltuk", slug: "comfort-vip-hair-transplant-and-aesthetic-treatment-chair" },
    { title: "Baş yıkama koltuğu", slug: "hair-washing-chair-with-ceramic-basin" },
    { title: "Crown FUE", slug: "ertip-crown-fue-micromotor-for-long-hair" },
    { title: "Kablo", slug: "handpiece-motor-cable-for-the-ertip-crown-fue-micromotor" }
  ];
  assert.deepEqual(searchProducts(catalog, "sac ekim"), [catalog[0], catalog[2]]);
  assert.deepEqual(searchProducts(catalog, "saç ekim koltuğu"), [catalog[0]]);
  assert.deepEqual(searchProducts(catalog, "sac ekimi mikro motor"), [catalog[2]]);
  assert.deepEqual(searchProducts(catalog, "hair transplant chair"), [catalog[0]]);
});
