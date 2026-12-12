import { getPayload } from "payload";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { serverEnv } from "../../src/lib/config/env.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
const cards = JSON.parse(readFileSync(path.join(dir, "cards.json"), "utf8"));
const films = JSON.parse(
  readFileSync(path.join(dir, "../catalog-assets/films.json"), "utf8"),
);
const hybrid = "hybrid-motorized-fue-punch-for-long-hair";
const slugs = [...new Set([...Object.keys(films), ...Object.keys(cards)])];
const opts = {
  depth: 0,
  locale: "tr",
  fallbackLocale: false,
  overrideAccess: true,
};
const products = { ...opts, collection: "products" };
const media = { ...opts, collection: "media" };

async function register(payload, source, filename, tr, en) {
  const old = (
    await payload.find({
      ...media,
      where: { filename: { equals: filename } },
      limit: 1,
    })
  ).docs[0];
  const data = readFileSync(source);
  if (old) {
    assert.equal(old.alt, tr.alt);
    assert.ok(
      readFileSync(
        path.join(payload.collections.media.config.upload.staticDir, filename),
      ).equals(data),
    );
    const localized = await payload.findByID({
      ...media,
      id: old.id,
      locale: "en",
    });
    if (localized.alt) {
      assert.equal(localized.alt, en.alt);
      return old.id;
    }
  }
  const mimetype = filename.endsWith(".mp4")
    ? "video/mp4"
    : filename.endsWith(".webp")
      ? "image/webp"
      : "image/jpeg";
  const doc =
    old ||
    (await payload.create({
      ...media,
      data: tr,
      file: { name: filename, mimetype, size: data.length, data },
      overwriteExistingFiles: false,
    }));
  assert.equal(doc.filename, filename);
  await payload.update({ ...media, id: doc.id, locale: "en", data: en });
  return doc.id;
}

async function apply(payload, slug) {
  const find = (draft) =>
    payload
      .find({ ...products, limit: 1, draft, where: { slug: { equals: slug } } })
      .then((res) => res.docs[0]);
  const item = await find(false);
  const latest = await find(true);
  if (
    item?._status !== "published" ||
    latest?._status !== "published" ||
    latest.id !== item.id
  )
    throw Error("no matching published product or has a draft");
  const changes = {};
  const track = films[slug];
  if (
    track &&
    !item.promoFilm &&
    !item.promoFilmMobile &&
    !item.promoFilmPoster
  ) {
    const { film, captions } = track;
    const pairs = [
      ["landscape", "promoFilm", "ürün filmi", "product film"],
      ["portrait", "promoFilmMobile", "dikey film", "vertical film"],
      ["poster", "promoFilmPoster", "film kapağı", "poster"],
    ];
    const english = await payload.findByID({
      ...products,
      locale: "en",
      id: item.id,
    });
    for (const [angle, field, tr, en] of pairs) {
      const url = film[angle];
      assert.ok(/^\/showroom\/films\/[a-z0-9\/-]+\.(mp4|jpg)$/.test(url));
      const source = path.resolve("public" + url);
      const filename =
        "ertip-film-" +
        path.basename(url, ".jpg") +
        (angle === "poster" ? "-poster.jpg" : "");
      changes[field] = await register(
        payload,
        source,
        filename,
        {
          alt: item.title + " · " + tr,
          ...(angle === "poster" ? {} : { caption: captions.tr }),
        },
        {
          alt: (english.title || item.title) + " · " + en,
          ...(angle === "poster" ? {} : { caption: captions.en }),
        },
      );
    }
    changes.showProductFilm = true;
    changes.filmDuration = film.durationSeconds;
    changes.filmAnimation = film.animation;
  } else if (slug === hybrid && item.promoFilm && !item.filmDuration) {
    const prior = await payload.findByID({ ...media, id: item.promoFilm });
    if (prior.filename === "ertip-long-hair-hybrid-v1-desktop.mp4") {
      changes.filmDuration = 24;
      changes.filmAnimation = true;
    }
  }
  if (cards[slug] && !item.catalogImage) {
    const { key, tr, en } = cards[slug];
    const filename = "ertip-punch-card-" + key + "-v1.webp";
    changes.catalogImage = await register(
      payload,
      path.join(dir, filename),
      filename,
      { alt: tr },
      { alt: en },
    );
  }
  if (!Object.keys(changes).length) return;
  const stillCurrent = await find(true);
  if (
    latest.updatedAt !== stillCurrent.updatedAt ||
    stillCurrent._status !== "published"
  )
    throw Error("concurrent edit");
  const saved = await payload.update({
    ...products,
    id: item.id,
    draft: false,
    data: { ...changes, _status: "published" },
  });
  for (const [key, value] of Object.entries(changes))
    assert.equal(saved[key], value);
  assert.equal(saved.mainImage, item.mainImage);
  assert.deepEqual(
    saved.variants?.map((v) => v.id),
    item.variants?.map((v) => v.id),
  );
}
async function importMedia(payload) {
  // One deployment, even across process restarts. Never re-add a removed film.
  const marker = path.join(
    payload.collections.media.config.upload.staticDir,
    ".catalog-film-import-20261212",
  );
  if (existsSync(marker)) return;
  let errors = 0;
  for (const slug of slugs) {
    try {
      await apply(payload, slug);
    } catch (error) {
      errors++;
      console.error(
        "Product media skipped",
        slug,
        error.name,
        error.message.slice(0, 135),
      );
    }
  }
  if (errors) throw Error("Unresolved products: " + errors);
  writeFileSync(marker, "complete", { flag: "wx" });
  console.info("CMS film and card import complete", slugs.length);
}
if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await importMedia(payload);
  } finally {
    await payload.destroy();
  }
}
