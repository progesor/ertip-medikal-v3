import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import sharp from "sharp";
import { productMedia } from "../../src/lib/catalog/product-media";
import photos from "../../src/lib/catalog/showroom.json";
import samples from "../../src/lib/catalog/showroom-media.json";

const filmSlug = "ertip-soft-tension-implantation-forceps-with-fenestrated-handle";
const slug = "ertip-implantation-forceps-with-solid-handle";
const row = { sku: "E20.01-45" };
const asset = {
  id: 9, alt: "Detail", mimeType: "image/jpeg", url: "/api/media/file/detail.jpg",
  createdAt: "", updatedAt: "",
};
const promoFilm = { ...asset, id: 12, url: "/api/media/file/film.mp4", mimeType: "video/mp4", caption: "Description" };

test("showroom photos need a unique, active, exact model on the right test page", () => {
  const product = { slug, variants: [row] };
  assert.equal(productMedia(product, false).closeUp(row), undefined);
  assert.equal(productMedia({ ...product, slug: filmSlug }, true).closeUp(row), undefined);
  const { closeUp } = productMedia(product, true);
  assert.equal(closeUp(row)?.src, "/showroom/closeups/E20.01-45.jpg");
  assert.equal(closeUp({ sku: "E20.01" }), undefined);
  assert.equal(closeUp({ ...row, isActive: false }), undefined);
  assert.equal(productMedia({ slug, variants: [row, row] }, true).closeUp(row), undefined);
  assert.equal(productMedia({ slug: filmSlug }, false).film, undefined);
});

test("any CMS product can use its own uploads independently of preview defaults", () => {
  for (const preview of [true, false]) {
    const { film } = productMedia({ slug: filmSlug, promoFilm, promoFilmPoster: asset }, preview);
    assert.deepEqual(film, { landscape: promoFilm.url, portrait: undefined, poster: asset.url, caption: "Description" });
    const { closeUp } = productMedia({ slug, variants: [row] }, preview);
    assert.deepEqual(closeUp({ ...row, variantDetail: asset }), { src: asset.url, alt: asset.alt });
    assert.equal(closeUp({ isActive: false, variantDetail: asset }), undefined);
    const mobile = { ...promoFilm, url: "https://example.org/film.webm", mimeType: "video/webm" };
    assert.equal(productMedia({ slug: "motor", promoFilmMobile: mobile }, preview).film, undefined);
    assert.equal(productMedia({ slug: "motor", promoFilm, promoFilmMobile: mobile }, preview).film?.portrait, mobile.url);
  }
});

test("unresolved, protected, wrong-type and unsafe uploads stay out of the presentation", () => {
  for (const invalid of [3, asset, { ...promoFilm, mimeType: "application/pdf" },
    ...["javascript:void(0)", "//example.org/file", "/\\host", ""].map(url => ({ ...promoFilm, url }))]) {
    assert.equal(productMedia({ slug: filmSlug, promoFilm: invalid }, true).film, undefined);
  }
  const hidden = productMedia({ slug: filmSlug, promoFilm }, true, new Set(["9", "12"]));
  assert.equal(hidden.film, undefined);
  assert.equal(hidden.closeUp({ variantDetail: asset }), undefined);
  assert.equal(productMedia({ slug }, true).closeUp({ variantDetail: promoFilm }), undefined);
});

test("each film has localized captions, an independent portrait edit and matching durations only in preview", async () => {
  const files = new Set<string>();
  for (const [slug, sample] of Object.entries(samples)) {
    if (!("film" in sample)) continue;
    assert.equal(productMedia({ slug }, false).film, undefined);
    const film = productMedia({ slug }, true, undefined, "tr").film;
    const en = productMedia({ slug }, true, undefined, "en").film;
    assert.ok(film?.portrait && film.poster && film.animation && film.caption && en?.caption);
    assert.notEqual(film.caption, en.caption);
    assert.equal(film.landscape, en.landscape);
    for (const url of [film.landscape, film.portrait]) {
      assert.ok(!files.has(url), url);
      files.add(url);
      const bytes = readFileSync("public" + url);
      assert.equal(bytes.toString("ascii", 4, 8), "ftyp");
      assert.ok(bytes.indexOf("moov") > 0 && bytes.indexOf("moov") < bytes.indexOf("mdat"));
      const header = bytes.indexOf("mvhd");
      assert.ok(header > 0);
      assert.equal(bytes[header + 4], 0);
      assert.equal(bytes.readUInt32BE(header + 20) / bytes.readUInt32BE(header + 16), film.durationSeconds, url);
    }
    assert.equal((await sharp("public" + film.poster).metadata()).width, 800);
  }
  assert.ok(files.size >= 12);
});

test("every photographed forceps has a film for its own model in both languages", () => {
  const forceps = Object.keys(photos.products).filter(slug => slug.split("-").includes("forceps"));
  assert.ok(forceps.length >= 28);
  for (const slug of forceps) {
    const tr = productMedia({ slug }, true, undefined, "tr").film;
    const en = productMedia({ slug }, true, undefined, "en").film;
    const model = tr?.caption?.match(/^E\d{2}\.\d{2}(?:-\d{2})?\b/)?.[0];
    assert.ok(model && en?.caption?.includes(model), slug);
    const path = "/showroom/films/forceps/" + model.toLowerCase().replace(".", "-");
    assert.equal(tr?.landscape, path + ".mp4", slug);
    assert.equal(tr?.portrait, path + "-vertical.mp4", slug);
    assert.equal(tr?.poster, path + ".jpg", slug);
  }
});

test("the punch range and Versi holder use the matching preview without masking CMS uploads", () => {
  const models = {
    "smooth-edged-motorized-fue-punch": "110-094-303",
    "serrated-motorized-fue-punch": "110-094 S-303",
    "xss-serrated-motorized-fue-punch": "110-094-XSS-303",
    "smooth-edged-manual-fue-punch": "310-900-304",
    "star-tipped-manual-fue-punch": "310-900 S-304",
    "v-tipped-manual-beard-fue-punch": "310-900 B-304",
    "versi-manual-punch-holder": "180-004",
  };
  for (const [slug, code] of Object.entries(models)) {
    const film = productMedia({ slug }, true).film;
    const name = code.toLowerCase().replaceAll(" ", "-");
    assert.ok(film, slug);
    assert.ok(film.landscape.startsWith("/showroom/films/punches/" + name + "-v"), slug);
    assert.ok(film.caption?.includes(code), slug);
    assert.ok(productMedia({ slug }, true, undefined, "en").film?.caption?.includes(code), slug);
    assert.equal(productMedia({ slug, promoFilm }, true).film?.landscape, promoFilm.url);
  }
  assert.equal(productMedia({ slug: "xs-extra-safe-motorized-fue-punch" }, true).film?.landscape, "/showroom/films/xs.mp4");
  assert.equal(productMedia({ slug: "slotted-motorized-fue-punch-for-long-hair" }, true).film?.landscape, "/showroom/films/slotted.mp4");
});

test("the Crown film describes the button-based 710-002 and CMS replacement clears sample captions", () => {
  const product = { slug: "ertip-crown-fue-micromotor-for-long-hair" };
  assert.match(productMedia(product, true).film?.caption ?? "", /710-002.*Fiziksel tuşlu.*3,5 inç/);
  const replacement = productMedia({ ...product, promoFilm: { ...promoFilm, caption: null } }, true);
  assert.equal(replacement.film?.caption, undefined);
  assert.equal(replacement.film?.portrait, undefined);
  assert.equal(replacement.film?.poster, undefined);
});

test("showroom references nine full-resolution close-ups", async () => {
  const paths = new Set<string>();
  for (const sample of Object.values(samples)) {
    if (!("details" in sample)) continue;
    for (const [sku, url] of Object.entries(sample.details)) {
      assert.ok(url.endsWith("/" + sku + ".jpg"));
      const info = await sharp("public" + url).metadata();
      assert.deepEqual([info.width, info.height, info.exif], [1500, 1500, undefined]);
      paths.add(url);
    }
  }
  assert.equal(paths.size, 9);
});
