import { createLocalReq, getPayload, initTransaction, commitTransaction, killTransaction } from "payload";
import { readFileSync, existsSync, writeFileSync } from "node:fs";
import sharp from "sharp";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { serverEnv } from "../../src/lib/config/env.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
import { catalogLabel } from "../../src/lib/i18n/catalogLabels.ts";
import { validateGalleries } from "../../src/lib/catalog/option-galleries.ts";

const assets = name => JSON.parse(readFileSync(path.join(dir, "../catalog-assets", name + ".json"), "utf8"));
const chairs = assets("chair-photos");
const stools = assets("stool-photos");
const manual = ["smooth-edged-manual-fue-punch", "star-tipped-manual-fue-punch", "v-tipped-manual-beard-fue-punch"];
const slugs = [...Object.keys(chairs), ...Object.keys(stools), ...manual];
const opts = {
  depth: 0,
  locale: "tr",
  fallbackLocale: false,
  overrideAccess: true,
};
const products = { ...opts, collection: "products" };
const media = { ...opts, collection: "media" };

async function verify(payload, doc, input) {
  const file = path.join(payload.collections.media.config.upload.staticDir, doc.filename);
  const pixels = src => sharp(src).ensureAlpha().raw().toBuffer();
  assert.ok((await pixels(input)).equals(await pixels(file)), doc.filename);
}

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
    await verify(payload, old, data);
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
  // A rolled-back deployment may have left an unregistered file. Payload
  // will reserve a unique name and we still verify the stored image below.
  await verify(payload, doc, data);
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

  const english = await payload.findByID({ ...products, locale: "en", id: item.id });
  const tr = {};
  const en = {};
  async function add(file, alt, altEn) {
    assert.match(file, /^(?:chairs\/)?[a-z0-9-]+\.webp$/);
    return register(payload, path.resolve("public/showroom", file),
      "ertip-gallery-" + path.basename(file), { alt }, { alt: altEn });
  }
  const chair = chairs[slug];
  if (manual.includes(slug)) {
    if (item.visualGuides?.length || english.visualGuides?.length) return;
    for (const [locale, changes, title, label] of [
      ["tr", tr, "0,9 mm manuel Punch uçlarını karşılaştırın", "Düz 310-900-304, yıldız 310-900 S-304, V uçlu 310-900 B-304"],
      ["en", en, "Compare 0.9 mm manual punch tips", "Smooth 310-900-304, star 310-900 S-304, V-shaped 310-900 B-304"],
    ]) {
      const file = "punch-" + locale;
      changes.visualGuides = [{
        title, enabled: true,
        image: await add(file + ".webp", label, label),
        mobileImage: await add(file + "-mobile.webp", label, label),
      }];
    }
  } else {
    if (item.useOptionGalleries || item.galleryAttribute || item.optionGalleries?.length ||
        item.galleryViews?.length || english.galleryViews?.length || item.galleryNote || english.galleryNote) return;
    tr.useOptionGalleries = true;
    tr.galleryAttribute = "Döşeme";
    if (!chair) tr.galleryAttribute2 = "Yıldız Ayak Kaplaması";
    tr.optionGalleries = [];
    for (const [label, files] of Object.entries(chair?.photos || stools[slug])) {
      const [primaryValue, secondaryValue] = label.split(" / ");
      const images = [];
      for (const file of [files].flat()) {
        const alt = label + (images.length ? " · Detay" : "");
        images.push(await add(file, item.title + " · " + alt,
          (english.title || item.title) + " · " + catalogLabel(label, "en") + (images.length ? " · Detail" : "")));
      }
      tr.optionGalleries.push({ primaryValue, secondaryValue, images });
    }
    assert.equal(validateGalleries(tr.optionGalleries, { ...item, ...tr }), true);
    if (chair) {
      const base = chair.model !== "elegance";
      tr.galleryNote = (base ? "Taban kaplaması döşemeyle aynı renkte gösterilir. " : "") + "Donanım seçiminize göre değişebilir.";
      en.galleryNote = (base ? "The base is shown in the same colour as the upholstery. " : "") + "Equipment may vary with your selection.";
      for (const [changes, labels] of [
        [tr, ["Başlık", "Oturum ve kolçaklar", "Taban ve kaldırma mekanizması"]],
        [en, ["Headrest", "Seat and armrests", "Base and lift"]],
      ]) changes.galleryViews = chair.focus.map(([focusX, focusY], i) =>
        ({ label: labels[i], zoom: i === 0 ? 2.5 : 1.8, focusX, focusY }));
    }
  }
  const current = await find(true);
  assert.equal(current?._status, "published");
  assert.equal(current.updatedAt, latest.updatedAt);
  const req = await createLocalReq({ locale: "tr" }, payload);
  assert.ok(await initTransaction(req));
  try {
    for (const [locale, changes] of [["tr", tr], ["en", en]]) {
      if (!Object.keys(changes).length) continue;
      req.locale = locale;
      const saved = await payload.update({ ...products, id: item.id, locale, req, draft: false,
        data: { ...changes, _status: "published" } });
      assert.equal(saved.mainImage, item.mainImage);
      assert.deepEqual(saved.variants?.map(v => [v.id,v.sku,v.combinationKey]), item.variants?.map(v => [v.id,v.sku,v.combinationKey]));
      if (tr.optionGalleries) assert.deepEqual(saved.optionGalleries.map(v => v.images), tr.optionGalleries.map(v => v.images));
      if (changes.visualGuides) assert.equal(saved.visualGuides[0]?.image, changes.visualGuides[0].image);
      if (changes.galleryViews) assert.equal(saved.galleryViews[0]?.label, changes.galleryViews[0].label);
    }
    await commitTransaction(req);
  } catch (error) {
    await killTransaction(req);
    throw error;
  }
}
export async function run(payload) {
  // One deployment, even across process restarts. Never re-add removed mappings.
  const marker = path.join(
    payload.collections.media.config.upload.staticDir,
    ".option-gallery-import-20261212",
  );
  if (existsSync(marker)) return;
  // WebP is treated as potentially animated. Keep this standalone process's
  // original-size output lossless, retaining normal CMS thumbnail generation.
  const upload = payload.collections.media.config.upload;
  const original = upload.formatOptions;
  upload.formatOptions = { format: "webp", options: { lossless: true, effort: 1 } };
  let errors = 0;
  for (const slug of slugs) {
    try {
      await apply(payload, slug);
      console.info('Gallery checked', slug);
    } catch (error) {
      errors++;
      console.error(
        "Product media skipped",
        slug,
        error.name,
        error.message.slice(0, 180), error.data?.errors?.[0]?.message,
      );
    }
  }
  upload.formatOptions = original;
  if (errors) throw Error("Unresolved products: " + errors);
  writeFileSync(marker, "complete", { flag: "wx" });
  console.info("CMS gallery and guide import complete", slugs.length);
}
if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await run(payload);
  } finally {
    await payload.destroy();
  }
}
