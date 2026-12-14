import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import sharp from "sharp";
import { filmPlaybackUrl, isFilmFilename } from "../../src/lib/catalog/film-playback";
import { catalogCover, productMedia, publicGallery, publicPhoto } from "../../src/lib/catalog/product-media";
import photos from "../../src/lib/catalog/showroom.json";
import samples from "../../scripts/catalog-assets/films.json";

const asset = {
  id: 9, alt: "Detail", mimeType: "image/jpeg", url: "/api/media/file/detail.jpg",
  createdAt: "", updatedAt: "",
};
const promoFilm = { ...asset, id: 12, url: "/api/media/file/film.mp4", mimeType: "video/mp4", caption: "Description" };

test("playback preserves signed and external URLs and only routes CMS video filenames", () => {
  const origin = "https://example.org";
  assert.equal(filmPlaybackUrl(promoFilm.url), "/api/product-film?file=film.mp4");
  assert.equal(filmPlaybackUrl(origin + "/api/media/file/Ert%C4%B1p%20EN.webm", origin),
    "/api/product-film?file=Ert%C4%B1p%20EN.webm");
  for (const url of [origin + promoFilm.url, promoFilm.url + "?signature=x", asset.url, "/showroom/film.mp4"]) {
    assert.equal(filmPlaybackUrl(url, "https://different.example"), url);
  }
  for (const name of [null, "", "../film.mp4", "movie.mp4/file.mp4", "poster.jpg", "file.pdf"]) {
    assert.equal(isFilmFilename(name), false);
  }
});

test("catalog and search respect cover overrides, removal and protected media", () => {
  const card = { ...asset, id: 10, url: "/api/media/file/card.webp" };
  const row = { catalogImage: card, mainImage: asset };
  assert.equal(catalogCover(row, new Set())?.url, card.url);
  assert.equal(catalogCover({ ...row, catalogImage: null }, new Set())?.url, asset.url);
  assert.equal(catalogCover(row, new Set(["10"]))?.url, asset.url);
  assert.equal(catalogCover(row, new Set(["9", "10"])), undefined);
  assert.equal(catalogCover({ mainImage: null }, new Set()), undefined);
});

test("public galleries keep CMS order and expose only photo URLs and alt text", () => {
  const other = { ...asset, id: 12, url: "/api/media/file/two.webp" };
  const rows = [other, { ...asset, id: 10 }, promoFilm, 321, asset].map(image => ({ image }));
  assert.deepEqual(publicGallery(rows, new Set(["10"])), [
    { image: { url: other.url, alt: other.alt } },
    { image: { url: asset.url, alt: asset.alt } },
  ]);
  assert.deepEqual(publicGallery([], new Set()), []);
});

test("film switch, clearing and replacing the upload always override old preview data", () => {
  const pair = { promoFilm, promoFilmMobile: promoFilm, promoFilmPoster: asset };
  assert.equal(productMedia(pair).film, undefined);
  assert.equal(productMedia({ ...pair, showProductFilm: false }).film, undefined);
  assert.equal(productMedia({ ...pair, showProductFilm: true, promoFilm: null }).film, undefined);
  const { film } = productMedia({ ...pair, showProductFilm: true, filmCaption: " Alternate ", filmDuration: 18, filmAnimation: true });
  assert.deepEqual(film, {
    landscape: promoFilm.url, portrait: promoFilm.url, poster: asset.url, caption: "Alternate",
    durationSeconds: 18, animation: true,
  });
  const onlyMain = productMedia({ showProductFilm: true, promoFilm, filmCaption: " " }).film;
  assert.equal(onlyMain?.portrait, undefined);
  assert.equal(onlyMain?.caption, "Description");
  assert.equal(onlyMain?.poster, undefined);
  assert.equal(onlyMain?.durationSeconds, undefined);
});

test("localized films take priority as a set and never mix a common poster or mobile cut into a translation", () => {
  const common = {
    showProductFilm: true, promoFilm, promoFilmMobile: promoFilm, promoFilmPoster: asset,
    filmDuration: 12, filmAnimation: true,
  };
  const landscape = { ...promoFilm, id: 21, url: "/en.mp4", caption: "English" };
  const portrait = { ...promoFilm, id: 22, url: "/en-mobile.mp4" };
  const poster = { ...asset, id: 23, url: "/en.jpg" };
  const localizedFilm = { landscape, portrait, poster, duration: 25 };
  assert.deepEqual(productMedia({ ...common, localizedFilm }).film, {
    landscape: "/en.mp4", portrait: "/en-mobile.mp4", poster: "/en.jpg",
    caption: "English", animation: true, durationSeconds: 25,
  });
  const single = productMedia({ ...common, localizedFilm: { landscape } }).film;
  assert.equal(single?.portrait, undefined);
  assert.equal(single?.poster, undefined);
  assert.equal(single?.durationSeconds, 12);
  assert.deepEqual(
    productMedia({ ...common, localizedFilm: { ...localizedFilm, landscape: null } }).film,
    productMedia(common).film,
  );
  assert.equal(productMedia({ showProductFilm: true, localizedFilm }).film?.portrait, "/en-mobile.mp4");
  assert.equal(productMedia({ ...common, localizedFilm, showProductFilm: false }).film, undefined);
  assert.equal(productMedia({ ...common, localizedFilm }, new Set(["21"])).film, undefined);
  const restricted = productMedia({ ...common, localizedFilm }, new Set(["22", "23"])).film;
  assert.equal(restricted?.portrait, undefined);
  assert.equal(restricted?.poster, undefined);
});

test("close-ups are disabled by default and general photos do not impersonate variant photos", () => {
  const row = { variantDetail: asset };
  const off = productMedia({ closeUpImage: asset });
  assert.equal(off.closeUp(row), undefined);
  assert.equal(off.generalCloseUp, undefined);
  const on = productMedia({ showCloseUps: true, closeUpImage: asset });
  assert.deepEqual(on.generalCloseUp, { src: asset.url, alt: asset.alt });
  assert.deepEqual(on.closeUp(row), on.generalCloseUp);
  assert.equal(on.closeUp({ ...row, isActive: false }), undefined);
  assert.equal(on.closeUp({}), undefined);
  assert.equal(productMedia({ showCloseUps: true }).generalCloseUp, undefined);
});

test("unresolved, protected, wrong-type and unsafe uploads stay out of all optional views", () => {
  for (const invalid of [3, asset, { ...promoFilm, mimeType: "application/pdf" },
    ...["javascript:void(0)", "//example.org/file", "/\\host", ""].map(url => ({ ...promoFilm, url }))]) {
    assert.equal(productMedia({ showProductFilm: true, promoFilm: invalid }).film, undefined);
  }
  const protectedIds = new Set(["9", "12"]);
  const hidden = productMedia({
    showProductFilm: true, promoFilm, showCloseUps: true, closeUpImage: asset,
    showStudioDetails: true, mainImage: asset, studioDetails: [{ image: asset }, { zoom: 2 }],
  }, protectedIds);
  assert.equal(hidden.film, undefined);
  assert.equal(hidden.generalCloseUp, undefined);
  assert.equal(hidden.closeUp({ variantDetail: asset }), undefined);
  assert.equal(publicPhoto(asset, protectedIds), undefined);
  assert.deepEqual(hidden.studioGallery, []);
  assert.equal(productMedia({ showCloseUps: true }).closeUp({ variantDetail: promoFilm }), undefined);
});

test("archived showroom slugs do not enable any presentation feature", () => {
  for (const slug of Object.keys(samples)) {
    const legacy = { slug, showCloseUps: false };
    const view = productMedia(legacy);
    assert.equal(view.film, undefined);
    assert.equal(view.closeUp({ isActive: true }), undefined);
    assert.deepEqual(view.studioGallery, []);
  }
});

const archive = (slug: string, locale: "tr" | "en" = "tr") => {
  const entry = samples[slug as keyof typeof samples];
  return entry && { ...entry.film, caption: entry.captions[locale] };
};

test("each film has localized captions, an independent portrait edit and matching durations in the import archive", async () => {
  const files = new Set<string>();
  for (const [slug, sample] of Object.entries(samples)) {
    if (!("film" in sample)) continue;
    const film = archive(slug);
    const en = archive(slug, "en");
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
    const { width, height } = await sharp("public" + film.poster).metadata();
    assert.ok(
      (width === 800 && height === 450) || (width === 1280 && height === 720),
      `Unexpected film poster size for ${slug}: ${width}×${height}`,
    );
  }
  assert.ok(files.size >= 12);
});

test("every photographed forceps has a film for its own model in both languages", () => {
  const forceps = Object.keys(photos.products).filter(slug => slug.split("-").includes("forceps"));
  assert.ok(forceps.length >= 28);
  for (const slug of forceps) {
    const tr = archive(slug);
    const en = archive(slug, "en");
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
    const film = archive(slug);
    const name = code.toLowerCase().replaceAll(" ", "-");
    assert.ok(film, slug);
    assert.ok(film.landscape.startsWith("/showroom/films/punches/" + name + "-v"), slug);
    assert.ok(film.caption?.includes(code), slug);
    assert.ok(archive(slug, "en")?.caption?.includes(code), slug);
    assert.equal(productMedia({ showProductFilm: true, promoFilm }).film?.landscape, promoFilm.url);
  }
  assert.equal(archive("xs-extra-safe-motorized-fue-punch")?.landscape, "/showroom/films/xs.mp4");
  assert.equal(archive("slotted-motorized-fue-punch-for-long-hair")?.landscape, "/showroom/films/slotted.mp4");
});

test("the Crown film describes the button-based 710-002 and CMS replacement clears sample captions", () => {
  const product = { slug: "ertip-crown-fue-micromotor-for-long-hair" };
  assert.match(archive(product.slug)?.caption ?? "", /710-002.*Fiziksel tuşlu.*3,5 inç/);
  const replacement = productMedia({ showProductFilm: true, promoFilm: { ...promoFilm, caption: null } });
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
