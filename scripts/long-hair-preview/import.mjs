import { getPayload } from "payload";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { serverEnv } from "../../src/lib/config/env.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
const copy = JSON.parse(readFileSync(path.join(dir, "product.json"), "utf8"));
const { slug } = copy;
const photos = [
  "main",
  "edge",
  "face",
  "notches",
  "smooth",
  "profile",
  "hybrid",
];
const stem = "ertip-long-hair-hybrid-";
const original = (key) => stem + "v1-" + key + ".webp";
const square = (key) => stem + "v2-" + key + ".webp";

async function publish(payload) {
  const settings = {
    depth: 0,
    locale: "tr",
    fallbackLocale: false,
    overrideAccess: true,
  };
  const opts = { ...settings, collection: "products" };
  const current = async (locale, draft = false) =>
    (
      await payload.find({
        ...opts,
        locale,
        draft,
        where: { slug: { equals: slug } },
        limit: 1,
      })
    ).docs[0];
  const item = await current("tr");
  if (!item) return;
  const latest = await current("tr", true);
  if (latest?._status === "draft") return;
  const english = await current("en");
  if (
    !english ||
    english.id !== item.id ||
    item.title !== copy.tr.title ||
    english.title !== copy.en.title ||
    item.variants?.length !== 55
  )
    return;
  const mediaOpts = { ...settings, collection: "media" };
  const media = async (id) => payload.findByID({ ...mediaOpts, id });
  if ((await media(item.promoFilm)).filename !== stem + "v1-desktop.mp4")
    return;
  const ids = [item.mainImage, ...item.gallery.map((row) => row.image)];
  const docs = await Promise.all(ids.map(media));
  const hasHair = docs[1]?.filename === square("strand");
  if (hasHair) docs.splice(1, 1);
  if (docs.length !== photos.length) return;
  for (const [i, key] of photos.entries()) {
    if (
      ![original(key), square(key)].includes(docs[i].filename) ||
      docs[i].alt !== copy.tr.alt[key]
    )
      return;
  }
  for (const [i, key] of photos.entries()) {
    if (docs[i].filename !== original(key)) continue;
    const filePath = path.join(dir, square(key));
    const updated = await payload.update({
      ...mediaOpts,
      id: docs[i].id,
      filePath,
      overwriteExistingFiles: false,
      data: { alt: copy.tr.alt[key] },
    });
    assert.equal(updated.filename, square(key));
    assert.equal(updated.width, updated.height);
  }
  let strand;
  if (!hasHair) {
    const filename = square("strand");
    const fromMedia = (
      await payload.find({
        ...mediaOpts,
        where: { filename: { equals: filename } },
        limit: 1,
      })
    ).docs[0];
    if (fromMedia) assert.equal(fromMedia.alt, copy.tr.alt.strand);
    strand =
      fromMedia ??
      (await payload.create({
        ...mediaOpts,
        data: { alt: copy.tr.alt.strand },
        filePath: path.join(dir, filename),
        overwriteExistingFiles: false,
      }));
    await payload.update({
      ...mediaOpts,
      id: strand.id,
      locale: "en",
      data: { alt: copy.en.alt.strand },
    });
  }
  const fresh = await current("tr", true);
  if (fresh?.updatedAt !== latest.updatedAt || fresh?._status === "draft")
    return;
  for (const [locale, p] of [
    ["tr", item],
    ["en", english],
  ]) {
    const data = {};
    if (
      p.shortDescription !== copy[locale].shortDescription &&
      p.description.startsWith(
        locale === "tr"
          ? "## Uzun saç için iki farklı kenar"
          : "## Two edge profiles for long hair FUE",
      )
    ) {
      const { shortDescription, description, specs } = copy[locale];
      Object.assign(data, { shortDescription, description, specs });
    }
    if (p.meta?.title === copy[locale].title + " | ERTIP Medikal")
      data.meta = { ...p.meta, title: copy[locale].meta.title };
    if (locale === "tr" && strand)
      data.gallery = [{ image: strand.id }, ...p.gallery];
    if (Object.keys(data).length)
      await payload.update({
        ...opts,
        locale,
        id: item.id,
        draft: false,
        data: { ...data, _status: "published" },
      });
  }
  for (const locale of ["tr", "en"]) {
    const result = await current(locale);
    assert.equal(result.meta.title, copy[locale].title);
    assert.equal(result.gallery.length, 7);
    assert.equal(result.description, copy[locale].description);
    assert.equal(result.specs.length, copy[locale].specs.length);
    assert.deepEqual(
      result.variants.map((v) => v.id),
      item.variants.map((v) => v.id),
    );
    assert.equal(result.variants.length, 55);
    assert.equal(result.promoFilm, item.promoFilm);
    assert.equal(result.promoFilmMobile, item.promoFilmMobile);
    const hair = await payload.findByID({
      ...mediaOpts,
      locale,
      id: result.gallery[0].image,
    });
    assert.equal(hair.alt, copy[locale].alt.strand);
  }
  console.log("Hybrid square gallery and headings verified");
}

async function manualGallery(payload, definition) {
  const { slug, key, title } = definition;
  const settings = {
    depth: 0,
    locale: "tr",
    fallbackLocale: false,
    overrideAccess: true,
  };
  const opts = { ...settings, collection: "products" };
  const find = async (draft) =>
    (
      await payload.find({
        ...opts,
        draft,
        limit: 1,
        where: { slug: { equals: slug } },
      })
    ).docs[0];
  const item = await find(false);
  const latest = await find(true);
  if (
    item?.title !== title ||
    item?._status !== "published" ||
    latest?._status !== "published"
  )
    return;
  const mediaOpts = { ...settings, collection: "media" };
  const upload = async (angle, index) => {
    const filename = "ertip-manual-" + key + "-" + angle + "-v1.webp";
    const alt = definition.tr[index];
    const filePath = path.join(dir, filename);
    const existing = (
      await payload.find({
        ...mediaOpts,
        where: { filename: { equals: filename } },
        limit: 1,
      })
    ).docs[0];
    if (existing) assert.equal(existing.alt, alt);
    const doc =
      existing ||
      (await payload.create({
        ...mediaOpts,
        filePath,
        data: { alt },
        overwriteExistingFiles: false,
      }));
    const en = await payload.findByID({
      ...mediaOpts,
      id: doc.id,
      locale: "en",
    });
    if (!en.alt)
      await payload.update({
        ...mediaOpts,
        id: doc.id,
        locale: "en",
        data: { alt: definition.en[index] },
      });
    return doc.id;
  };
  const mainImage = await upload("main", 0);
  const detail = await upload("detail", 1);
  const oldGallery = item.gallery || [];
  if (mainImage === item.mainImage && oldGallery[0]?.image === detail) return;
  if ((await find(true))?.updatedAt !== latest.updatedAt) return;
  // Only these media relationships change. The previous main stays in Media.
  const gallery = [
    { image: detail },
    ...oldGallery.filter(
      (row) => row.image !== detail && row.image !== mainImage,
    ),
  ];
  await payload.update({
    ...opts,
    id: item.id,
    draft: false,
    data: { mainImage, gallery, _status: "published" },
  });
  const updated = await find(false);
  assert.equal(updated.mainImage, mainImage);
  assert.equal(updated.gallery[0].image, detail);
  assert.deepEqual(updated.variants, item.variants);
  assert.equal(updated.description, item.description);
  console.log("Manual gallery ready", slug);
}
if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await publish(payload);
    for (const definition of JSON.parse(
      readFileSync(path.join(dir, "manual.json"), "utf8"),
    ))
      await manualGallery(payload, definition);
  } finally {
    await payload.destroy();
  }
}
