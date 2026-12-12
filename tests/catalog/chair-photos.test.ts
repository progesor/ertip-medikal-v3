import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { chairPreview } from "../../src/lib/catalog/chair-photos";
import { chairViews } from "../../src/lib/catalog/chair-gallery";

const models = [
  ["comfort-vip-hair-transplant-and-aesthetic-treatment-chair", "comfort"],
  ["elegance-hair-transplant-and-aesthetic-treatment-chair", "elegance"],
  ["luxury-hair-transplant-and-aesthetic-treatment-chair", "luxury"],
];
const colours = {
  Beyaz: "white", Mavi: "blue", Bordo: "burgundy", Siyah: "black", "Koyu Gri": "dark-gray",
  Turuncu: "orange", "Açık Yeşil": "light-green", "Açık Gri": "light-gray",
  Mürdüm: "plum", Vizon: "taupe", Bej: "beige",
};
const attributes = [
  { id: "colour", name: "Döşeme", values: Object.keys(colours).join("-") },
  { id: "motor", name: "Motor", values: "3 motorlu-4 motorlu" },
];

test("the 33 chair photos follow model and upholstery across equipment changes", () => {
  const urls = new Set<string>();
  for (const [slug, model] of models) {
    const chair = chairPreview(slug, attributes);
    assert.ok(chair);
    assert.equal(chair.model, model);
    assert.ok(existsSync(`public/showroom/chairs/${model}-macro.webp`));
    for (const [colour, tone] of Object.entries(colours)) {
      const combinationKey = JSON.stringify([["id:motor", "3 motorlu"], ["id:colour", colour]]);
      const photos = chair.photos({ combinationKey, title: "Old title" });
      assert.deepEqual(photos, chair.photos({ title: colour + " – 4 motorlu" }));
      const url = photos[0].image.url;
      assert.equal(url, `/showroom/chairs/${model}-${tone}.webp`);
      assert.ok(existsSync("public" + url), url);
      urls.add(url);
      for (const locale of ["tr", "en"] as const) {
        const views = chairViews(chair.model, { url, alt: colour }, locale);
        assert.equal(views[0].focus.label, locale === "tr" ? "Başlık" : "Headrest");
        assert.equal(new Set(views.map(view => view.focus.origin)).size, 3);
        assert.ok(views.every(view => view.url === url && view.alt.startsWith(colour)));
      }
    }
  }
  assert.equal(urls.size, 33);
});

test("unavailable colours, inactive rows and unrelated products never inherit a chair photo", () => {
  const slug = models[0][0];
  assert.equal(chairPreview("medical-operator-stool-with-t-shaped-backrest", attributes), null);
  assert.equal(chairPreview(slug, []), null);
  const chair = chairPreview(slug, attributes);
  assert.ok(chair);
  assert.deepEqual(chair.photos({ title: "Mavi – 3 motorlu", isActive: false }), []);
  assert.deepEqual(chair.photos({ title: "3 motorlu" }), []);
  assert.deepEqual(chair.photos({ title: "Bordo", combinationKey: '[["id:colour","Mor"]]' }), []);
});
