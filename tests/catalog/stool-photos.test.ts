import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { stoolPreview } from "../../src/lib/catalog/stool-photos";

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

test("84 stool photos match their exact model, upholstery and base even for shared or missing codes", () => {
  const primary = new Set<string>();
  for (const [slug, model] of models) {
    const lookup = stoolPreview(slug, attributes);
    assert.ok(lookup);
    for (const [colour, tone] of Object.entries(colours)) {
      for (const [base, finish] of Object.entries(bases)) {
        const combinationKey = JSON.stringify([["id:base", base], ["id:colour", colour]]);
        const photos: ReturnType<typeof lookup> = lookup({ sku: colour === "Kahverengi" ? "" : "shared", combinationKey });
        const url: string = photos[0].image.url;
        assert.equal(url, `/showroom/ertip-stool-${model}-${finish}-${tone}-20261211.webp`);
        assert.deepEqual(lookup({ title: colour + " – " + base }), photos);
        for (const row of photos) assert.ok(existsSync("public" + row.image.url), row.image.url);
        primary.add(url);
      }
    }
  }
  assert.equal(primary.size, 84);
});

test("only the matching white chrome T stool receives the extra detail photo", () => {
  const lookup = stoolPreview(models[0][0], attributes);
  assert.ok(lookup);
  assert.equal(lookup({ title: "Beyaz – Kromaj" })[1].image.url, "/showroom/ertip-furniture-97-detail-v1.webp");
  assert.equal(lookup({ title: "Beyaz – Plastik" }).length, 1);
  assert.deepEqual(lookup({ title: "Mavi" }), []);
  assert.deepEqual(lookup({ title: "Mavi – Plastik", isActive: false }), []);
  assert.equal(stoolPreview("another-product", attributes), null);
});
