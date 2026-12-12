import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { optionGalleryIndex, validateGalleries } from "../../src/lib/catalog/option-galleries";
import assets from "../../scripts/catalog-assets/chair-photos.json";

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
    const chair = assets[slug as keyof typeof assets];
    const config = {
      attributes, galleryAttribute: "Döşeme", useOptionGalleries: true,
      optionGalleries: Object.entries(chair.photos).map(([primaryValue, file], id) => ({
        primaryValue, images: [{ id, url: "/showroom/" + file, mimeType: "image/webp", alt: primaryValue, createdAt: "", updatedAt: "" }],
      })),
      galleryViews: chair.focus.map(([focusX, focusY], i) => ({
        label: ["Başlık", "Oturum", "Taban"][i], focusX, focusY, zoom: i ? 1.8 : 2.5,
      })),
    };
    assert.equal(validateGalleries(config.optionGalleries, config), true);
    const lookup = optionGalleryIndex(config, new Set());
    assert.ok(lookup);
    assert.ok(existsSync(`public/showroom/chairs/${model}-macro.webp`));
    for (const [colour, tone] of Object.entries(colours)) {
      const combinationKey = JSON.stringify([["id:motor", "3 motorlu"], ["id:colour", colour]]);
      const photos = lookup({ combinationKey, title: "Old title" });
      assert.ok(photos);
      assert.deepEqual(photos, lookup({ title: colour + " – 4 motorlu" }));
      const url: string = photos.images[0].url;
      assert.equal(url, `/showroom/chairs/${model}-${tone}.webp`);
      assert.ok(existsSync("public" + url), url);
      urls.add(url);
      const views = photos.images.slice(1);
      assert.equal(views[0].label, "Başlık");
      assert.equal(new Set(views.map(view => view.focus?.origin)).size, 3);
      assert.ok(views.every(view => view.url === url));
    }
    assert.equal(lookup({ title: "Mavi – 3 motorlu", isActive: false }), undefined);
    assert.equal(lookup({ title: "3 motorlu" }), undefined);
    assert.equal(lookup({ title: "Bordo", combinationKey: '[["id:colour","Mor"]]' }), undefined);
  }
  assert.equal(urls.size, 33);
});
