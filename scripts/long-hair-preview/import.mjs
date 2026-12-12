import { getPayload } from "payload";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import { serverEnv } from "../../src/lib/config/env.ts";
import {
  createCombinationKey,
  parseLegacyAttributes,
  buildLegacyVariantTitle,
} from "../../src/lib/sku-engine/legacyPunch.ts";

const dir = path.dirname(fileURLToPath(import.meta.url));
const copy = JSON.parse(readFileSync(path.join(dir, "product.json"), "utf8"));
const { slug, attributes } = copy;
const photos = [
  "main",
  "edge",
  "face",
  "notches",
  "smooth",
  "profile",
  "hybrid",
];
const files = [...photos, "desktop", "mobile", "poster"];
const parsed = parseLegacyAttributes(attributes);
const variants = parsed[0].values.flatMap((diameter) =>
  parsed[1].values.map((length) => ({
    title: buildLegacyVariantTitle(parsed, [diameter, length]),
    combinationKey: createCombinationKey(parsed, [diameter, length]),
    isActive: true,
  })),
);
assert.equal(new Set(variants.map((row) => row.combinationKey)).size, 55);

async function publish(payload) {
  const settings = { depth: 0, fallbackLocale: false, overrideAccess: true };
  const findProduct = async (name, locale = "tr", draft = false) => {
    const { docs } = await payload.find({
      ...settings,
      collection: "products",
      locale,
      where: { slug: { equals: name } },
      limit: 1,
      draft,
    });
    return docs[0];
  };
  for (const locale of ["tr", "en"]) {
    if (
      (await findProduct(slug, locale, true)) ||
      (await findProduct(slug, locale))
    )
      return;
  }
  const slotted = await findProduct(
    "slotted-motorized-fue-punch-for-long-hair",
  );
  const xss = await findProduct("xss-serrated-motorized-fue-punch");
  const crown = await findProduct("ertip-crown-fue-micromotor-for-long-hair");
  const category = slotted?.category?.length ? slotted.category : xss?.category;
  assert.ok(
    category?.length && category.every(Number.isInteger),
    "Missing punch category",
  );
  const relatedProducts = [crown, slotted, xss]
    .filter((p) => p?._status === "published")
    .map((p) => p.id);
  const media = {};
  // Only reuse complete, identical assets on retry. Never replace another upload.
  for (const key of files) {
    const film = key === "desktop" || key === "mobile";
    const filename =
      "ertip-long-hair-hybrid-v1-" + key + (film ? ".mp4" : ".webp");
    const filePath = path.join(dir, filename);
    const data = (locale) => ({
      alt: copy[locale].alt[key],
      ...(film ? { caption: copy[locale].caption } : {}),
    });
    const opts = { ...settings, collection: "media", locale: "tr" };
    let doc = (
      await payload.find({
        ...opts,
        where: { filename: { equals: filename } },
        limit: 1,
      })
    ).docs[0];
    if (doc) {
      assert.equal(doc.alt, data("tr").alt);
      assert.ok(
        readFileSync(
          path.join(
            payload.collections.media.config.upload.staticDir,
            filename,
          ),
        ).equals(readFileSync(filePath)),
      );
      const other = await payload.findByID({
        ...opts,
        locale: "en",
        id: doc.id,
      });
      assert.ok(!other.alt || data("en").alt === other.alt);
      if (other.alt) {
        media[key] = doc.id;
        continue;
      }
    } else {
      doc = await payload.create({
        ...opts,
        data: data("tr"),
        filePath,
        overwriteExistingFiles: false,
      });
    }
    await payload.update({
      ...opts,
      locale: "en",
      id: doc.id,
      data: data("en"),
    });
    media[key] = doc.id;
  }
  const localized = (locale) => {
    const { title, shortDescription, description, specs, meta } = copy[locale];
    return {
      title,
      shortDescription,
      description,
      specs,
      slug,
      meta: { ...meta, image: media.hybrid },
    };
  };
  const transactionID = await payload.db.beginTransaction();
  assert.ok(transactionID);
  const opts = {
    ...settings,
    req: { transactionID },
    collection: "products",
    locale: "tr",
  };
  try {
    const item = await payload.create({
      ...opts,
      draft: true,
      data: {
        ...localized("tr"),
        _status: "draft",
        category,
        relatedProducts,
        mainImage: media.main,
        galleryLayout: "right",
        gallery: photos.slice(1).map((key) => ({ image: media[key] })),
        promoFilm: media.desktop,
        promoFilmMobile: media.mobile,
        promoFilmPoster: media.poster,
        isOriginalErtipProduct: true,
        isFeatured: false,
        attributes,
        variants,
        skuRuleProfile: "manual",
        triggerVariantGeneration: false,
      },
    });
    await payload.update({
      ...opts,
      locale: "en",
      id: item.id,
      draft: false,
      data: { ...localized("en"), _status: "published" },
    });
    for (const locale of ["tr", "en"]) {
      const p = await payload.findByID({
        ...opts,
        locale,
        id: item.id,
        draft: false,
      });
      assert.equal(p._status, "published");
      assert.equal(p.slug, slug);
      assert.equal(p.title, copy[locale].title);
      assert.equal(p.description, copy[locale].description);
      assert.equal(p.specs.length, copy[locale].specs.length);
      assert.equal(p.variants.length, 55);
      assert.equal(
        new Set(
          p.variants.filter((v) => v.isActive).map((v) => v.combinationKey),
        ).size,
        55,
      );
      assert.equal(p.gallery.length, photos.length - 1);
      assert.equal(p.promoFilmMobile, media.mobile);
      assert.equal(p.promoFilm, media.desktop);
      assert.equal(p.promoFilmPoster, media.poster);
    }
    await payload.db.commitTransaction(transactionID);
    console.info("Hybrid long hair punch published on staging.");
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID);
    throw error;
  }
}

if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await publish(payload);
  } finally {
    await payload.destroy();
  }
}
