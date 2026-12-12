import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { optionGalleryIndex, validateGalleries } from "../../src/lib/catalog/option-galleries";
import assets from "../../scripts/catalog-assets/stool-photos.json";

const models = [
  ["medical-operator-stool-with-t-shaped-backrest", "t"],
  ["medical-operator-stool-with-oval-backrest", "oval"],
  ["backless-medical-operator-stool", "backless"],
];
const colours = {
  Beyaz: "white", Bej: "beige", "Sütlü Kahve": "latte", Kahverengi: "brown",
  "Açık Gri": "light-gray", Gri: "gray", "Koyu Gri": "dark-gray", Siyah: "black",
  "Açık Yeşil": "light-green", Mavi: "blue", Turuncu: "orange", Kırmızı: "red",
  Bordo: "burgundy", Mürdüm: "plum",
};
const bases = { Kromaj: "chrome", Plastik: "plastic" };
const attributes = [
  { id: "colour", name: "Döşeme", values: Object.keys(colours).join("-") },
  { id: "base", name: "Yıldız Ayak Kaplaması", values: Object.keys(bases).join("-") },
];

function stoolGallery(slug: string) {
  const config = {
    attributes, galleryAttribute: "Döşeme", galleryAttribute2: "Yıldız Ayak Kaplaması", useOptionGalleries: true,
    optionGalleries: Object.entries(assets[slug as keyof typeof assets]).map(([label, files]) => {
      const [primaryValue, secondaryValue] = label.split(" / ");
      return {
        primaryValue, secondaryValue,
        images: files.map((file, id) => ({
          id, alt: label, mimeType: "image/webp", url: "/showroom/" + file, createdAt: "", updatedAt: "",
        })),
      };
    }),
  };
  assert.equal(validateGalleries(config.optionGalleries, config), true);
  return optionGalleryIndex(config, new Set());
}

test("84 stool photos match their exact model, upholstery and base even for shared or missing codes", () => {
  const primary = new Set<string>();
  for (const [slug, model] of models) {
    const lookup = stoolGallery(slug);
    assert.ok(lookup);
    for (const [colour, tone] of Object.entries(colours)) {
      for (const [base, finish] of Object.entries(bases)) {
        const combinationKey = JSON.stringify([["id:base", base], ["id:colour", colour]]);
        const photos: ReturnType<typeof lookup> = lookup({ sku: colour === "Kahverengi" ? "" : "shared", combinationKey });
        assert.ok(photos);
        const url: string = photos.images[0].url;
        assert.equal(url, `/showroom/ertip-stool-${model}-${finish}-${tone}-20261211.webp`);
        assert.deepEqual(lookup({ title: colour + " – " + base }), photos);
        for (const row of photos.images) assert.ok(existsSync("public" + row.url), row.url);
        primary.add(url);
      }
    }
  }
  assert.equal(primary.size, 84);
});

test("only the matching white chrome T stool receives the extra detail photo", () => {
  const lookup = stoolGallery(models[0][0]);
  assert.ok(lookup);
  assert.equal(lookup({ title: "Beyaz – Kromaj" })?.images[1].url, "/showroom/ertip-furniture-97-detail-v1.webp");
  assert.equal(lookup({ title: "Beyaz – Plastik" })?.images.length, 1);
  assert.deepEqual(lookup({ title: "Mavi" }), undefined);
  assert.deepEqual(lookup({ title: "Mavi – Plastik", isActive: false }), undefined);
});
