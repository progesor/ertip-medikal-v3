import { randomBytes } from "node:crypto";
import assert from "node:assert/strict";
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import sharp from "sharp";
import { getPayload } from "payload";
import { serverEnv } from "../../src/lib/config/env.ts";
import { getProtectedMediaSnapshot } from "../../src/lib/security/protectedMedia.ts";
import {
  loadImageOptimizationSettings,
  optimizeMediaDocument,
} from "../../src/lib/imageOptimization/server.ts";

const read = (file) =>
  readFileSync(fileURLToPath(new URL(file, import.meta.url)));

const locales = ["tr", "en"];
const opts = {
  locale: "tr",
  fallbackLocale: false,
  depth: 0,
  overrideAccess: true,
};
const media = { ...opts, collection: "media" };
async function prepare(payload, dir) {
  const { settings, currentFingerprint: fingerprint } =
    await loadImageOptimizationSettings(payload);
  const { ids } = await getProtectedMediaSnapshot(payload);
  const register = async (file, filename, tr, en) => {
    assert.equal(path.basename(filename), filename);
    const data = read("../../public/showroom/" + file);
    const mimetype = filename.endsWith(".mp4")
      ? "video/mp4"
      : filename.endsWith(".jpg")
        ? "image/jpeg"
        : "image/webp";
    let doc = (
      await payload.find({
        ...media,
        limit: 1,
        where: { filename: { equals: filename } },
      })
    ).docs[0];
    if (!doc)
      doc = await payload.create({
        ...media,
        data: tr,
        file: { name: filename, mimetype, size: data.length, data },
        overwriteExistingFiles: false,
      });
    assert.equal(doc.filename, filename);
    assert.equal(doc.alt, tr.alt);
    assert(!ids.has(String(doc.id)));
    const src = path.join(dir, filename);
    const stored = readFileSync(src);
    // Restore the original only if it is Payload's own re-encoding of this exact file.
    if (!stored.equals(data)) {
      assert(mimetype.startsWith("image/"));
      assert(
        stored.equals(
          await sharp(data, { animated: true }).rotate().toBuffer(),
        ),
      );
      const temp = src + ".catalog-" + process.pid;
      writeFileSync(temp, data, { flag: "wx" });
      assert(readFileSync(src).equals(stored));
      renameSync(temp, src);
    }
    if (doc.filesize !== data.length)
      doc = await payload.update({
        ...media,
        id: doc.id,
        data: { filesize: data.length },
      });
    if (!(await payload.findByID({ ...media, locale: "en", id: doc.id })).alt)
      await payload.update({ ...media, locale: "en", id: doc.id, data: en });
    if (
      mimetype.startsWith("image/") &&
      settings.enabled &&
      settings.status !== "running"
    ) {
      const result = await optimizeMediaDocument({
        media: doc,
        settings,
        fingerprint,
        force: false,
      });
      if (result.error) throw Error(result.error);
    }
    return doc.id;
  };
  return register;
}

const site = "https://ertip.progesor.net";
const slug = "ertip-adson-implantation-forceps";
const film = "ertip-adson-e11-01-45";
const lengths = [4, 5, 6, 7];
const angles = [40, 45, 55];
const options = lengths.flatMap((length, i) =>
  angles.map((angle) => ({ length, angle, sku: "E11.0" + i + "-" + angle })),
);
const content = {
  tr: {
    title: "Ertıp Adson Ekim Penseti",
    shortDescription:
      "Ertıp Adson ekim pensetinin geniş gövdesinde, uca yakın on enine oluk bulunur. Dört uç uzunluğu ve üç açı arasından seçim yapabilirsiniz.",
    description: `## Adson gövde ve tutuş yüzeyi

Ertıp E11 serisinde parmakların oturduğu geniş bölüm, on enine olukla belirginleşir. Olukların bittiği noktada gövde iki ince kola doğru daralır. Bu form, greft yerleştirirken parmaklarını uca yakın konumlandırmayı tercih eden ekipler için tasarlanmıştır.

## Uç uzunluğu ve açı seçimi

Uç uzunluğu, dirsekten pensetin ucuna kadar olan bölümü ifade eder. 4, 5, 6 ve 7 mm uzunlukların her biri 40°, 45° ve 55° açılarla sunulur. Uzunluk ve açı seçtiğinizde ilgili ucun üç boyutlu görünümünü inceleyebilirsiniz.

## Model kodları

4 mm için E11.00, 5 mm için E11.01, 6 mm için E11.02 ve 7 mm için E11.03 kodu kullanılır. Sipariş kodunun sonundaki sayı açıyı gösterir. Vitrin görselinde ve animasyonda yer alan E11.01-45 modeli 5 mm uzunluğunda, 45° açılı bir uca sahiptir.

## Malzeme ve yay sertliği

Penset, otoklavlanabilir antimanyetik paslanmaz çelikten üretilir. Daha yumuşak ya da daha sert yay tercih ediyorsanız teklif talebinizde belirtebilirsiniz.`,
    specs: [
      ["Kullanım alanı", "Greft yerleştirme"],
      ["Gövde formu", "Adson, enine oluklu tutuş yüzeyi"],
      ["Uç uzunlukları", "4, 5, 6 ve 7 mm"],
      ["Uç açıları", "40°, 45° ve 55°"],
      ["Malzeme", "Antimanyetik paslanmaz çelik"],
      ["Yeniden işleme", "Otoklavlanabilir"],
      ["Yay sertliği", "Talep üzerine özelleştirilebilir"],
    ],
    filmCaption: "Ertıp Adson E11.01-45 · 5 mm, 45°",
    meta: {
      title: "Ertıp Adson Ekim Penseti | E11 Serisi",
      description:
        "Ertıp Adson ekim pensetinin oluklu gövdesini ve 12 uç seçeneğini inceleyin. 4–7 mm uç uzunlukları ve 40°, 45°, 55° açılar için teklif alın.",
    },
  },
  en: {
    title: "Ertıp Adson Implantation Forceps",
    shortDescription:
      "Ertıp Adson implantation forceps have a broad handle with ten transverse grooves near the tip. Choose from four tip lengths and three angles.",
    description: `## The Adson grip

Ten transverse grooves mark the wide finger rest on the E11 handle. Beyond the grooves, the handle narrows into two slender arms. This design suits teams who prefer to hold the forceps close to the tip during graft placement.

## Tip length and angle

Tip length refers to the section from the bend to the end of the tip. Each length, 4, 5, 6 or 7 mm, comes in 40°, 45° and 55° angles. Select a length and angle to see a 3D view of that tip.

## Model codes

E11.00 denotes a 4 mm tip, E11.01 a 5 mm tip, E11.02 a 6 mm tip and E11.03 a 7 mm tip. The last two digits of the order code indicate the angle. The E11.01-45 model shown in the main image and animation has a 5 mm tip angled at 45°.

## Material and spring tension

The forceps are made of autoclavable, antimagnetic stainless steel. If you prefer lighter or firmer spring tension, please specify this in your quote request.`,
    specs: [
      ["Application", "Graft placement"],
      ["Handle", "Adson with a transversely grooved grip"],
      ["Tip lengths", "4, 5, 6 and 7 mm"],
      ["Tip angles", "40°, 45° and 55°"],
      ["Material", "Antimagnetic stainless steel"],
      ["Reprocessing", "Autoclavable"],
      ["Spring tension", "Customizable on request"],
    ],
    filmCaption: "Ertıp Adson E11.01-45 · 5 mm, 45°",
    meta: {
      title: "Ertıp Adson Implantation Forceps | E11 Series",
      description:
        "Explore the grooved Adson handle and 12 E11 tip options. Compare 4–7 mm tips in 40°, 45° and 55° angles and request a quote.",
    },
  },
};
function copy(locale) {
  const data = content[locale];
  return {
    ...data,
    slug,
    specs: data.specs.map(([key, value]) => ({ key, value })),
    _status: "published",
  };
}
async function assets(payload, dir) {
  const register = await prepare(payload, dir);
  const add = (name, tr, en) =>
    register("adson-e11/" + name, name, { alt: tr }, { alt: en });
  const mainImage = await add(
    "ertip-adson-e11-cover.webp",
    "Ertıp Adson Ekim Penseti, 5 mm 45°",
    "Ertıp Adson Implantation Forceps, 5 mm 45°",
  );
  const promoFilm = await add(
    film + ".mp4",
    "Ertıp Adson E11.01-45 yatay animasyon",
    "Ertıp Adson E11.01-45 landscape animation",
  );
  const promoFilmMobile = await add(
    film + "-vertical.mp4",
    "Ertıp Adson E11.01-45 dikey animasyon",
    "Ertıp Adson E11.01-45 portrait animation",
  );
  const promoFilmPoster = await add(
    film + ".jpg",
    "Ertıp Adson E11.01-45 animasyon kapağı",
    "Ertıp Adson E11.01-45 animation poster",
  );
  const tips = {};
  for (const { length, angle, sku } of options) {
    const label = "Ertıp Adson " + sku + " · " + length + " mm, " + angle + "°";
    tips[sku] = await add(
      "ertip-adson-e11-" + length + "mm-" + angle + ".webp",
      label + " uç görünümü",
      label + " tip detail",
    );
  }
  return { mainImage, promoFilm, promoFilmMobile, promoFilmPoster, tips };
}

async function insert(payload, req, art) {
  const products = { ...opts, req, collection: "products" };
  const existing = await payload.find({
    ...products,
    draft: true,
    limit: 1,
    where: {
      or: [
        { slug: { equals: slug } },
        { "variants.sku": { in: options.map((v) => v.sku) } },
      ],
    },
  });
  assert.equal(existing.totalDocs, 0);
  const previous = await payload.findByID({ ...products, id: 59 });
  assert(previous.category.includes(16));
  const category = [15, 16];
  const order = previous._order + "8";
  const attributes = [
    { name: "Uç Uzunluğu", values: lengths.join("-") },
    { name: "Açı", values: angles.map((v) => v + "°").join("-") },
  ].map((a) => ({ ...a, id: randomBytes(12).toString("hex") }));
  const variants = options.map(({ length, angle, sku }) => ({
    combinationKey: JSON.stringify([
      ["id:" + attributes[0].id, String(length)],
      ["id:" + attributes[1].id, angle + "°"],
    ]),
    title: length + " mm Uç Uzunluğu - " + angle + "° Açı",
    sku,
    isActive: true,
    variantImages: [{ image: art.tips[sku] }],
  }));
  const { mainImage, promoFilm, promoFilmMobile, promoFilmPoster } = art;
  const created = await payload.create({
    ...products,
    data: {
      ...copy("tr"),
      category,
      _order: order,
      mainImage,
      catalogImage: mainImage,
      gallery: [{ image: mainImage }],
      skuRuleProfile: "manual",
      isOriginalErtipProduct: true,
      showProductFilm: true,
      filmAnimation: true,
      promoFilm,
      promoFilmMobile,
      promoFilmPoster,
      filmDuration: 17,
      showCloseUps: false,
      showStudioDetails: false,
      hideMainImageWhenVariantSelected: false,
      attributes,
      variants,
    },
  });
  const id = created.id;
  await payload.update({
    ...products,
    locale: "en",
    id,
    data: {
      ...copy("en"),
      mainImage,
      catalogImage: mainImage,
      gallery: created.gallery,
      _order: order,
    },
  });
  for (const locale of locales) {
    const doc = await payload.findByID({ ...products, id, locale });
    assert.equal(doc.slug, slug);
    assert.equal(doc.title, content[locale].title);
    assert.equal(doc.specs[0].key, content[locale].specs[0][0]);
    assert.equal(doc.mainImage, mainImage);
    assert.equal(doc.promoFilmMobile, promoFilmMobile);
    assert.equal(doc._status, "published");
    assert.equal(doc.variants.length, 12);
    for (const v of variants) {
      const row = doc.variants.find((r) => r.sku === v.sku);
      assert.equal(row?.combinationKey, v.combinationKey);
      assert.equal(row?.variantImages[0]?.image, art.tips[v.sku]);
    }
  }
}
async function banner(payload, req) {
  const factory = (
    await payload.find({
      ...media,
      req,
      limit: 1,
      where: { filename: { equals: "ertip-signed-20261214.webp" } },
    })
  ).docs[0];
  assert(factory);
  const labels = {
    tr: "Fabrika görseli temsilidir.",
    en: "The factory image is illustrative.",
  };
  for (const locale of locales) {
    const page = { ...opts, locale, req, collection: "pages", id: 1 };
    const doc = await payload.findByID({ ...page, draft: true });
    assert.equal(doc._status, "published");
    assert.equal(doc.slug, "about-us");
    const layout = doc.layout;
    const hero = layout[0];
    assert.equal(hero.blockType, "hero");
    const production = layout.find(
      (b) => b.blockType === "mediaText" && b.image === factory.id,
    );
    if (production) {
      const ps = production.content.root.children;
      if (
        ps
          .at(-1)
          ?.children?.map((x) => x.text)
          .join("")
          .trim() === labels[locale]
      )
        ps.pop();
      production.image = null;
    }
    Object.assign(hero, {
      backgroundImage: factory.id,
      mobileBackgroundImage: null,
      theme: "dark",
      contentAlignment: "left",
      imageFocus: "center",
      overlayOpacity: "medium",
    });
    await payload.update({
      ...media,
      req,
      locale,
      id: factory.id,
      data: { caption: labels[locale] },
    });
    const saved = await payload.update({
      ...page,
      data: { layout, slug: doc.slug, _status: "published" },
    });
    assert.equal(saved.layout[0].backgroundImage, factory.id);
    assert.equal(saved.layout.length, layout.length);
  }
}

export async function publish(payload) {
  assert([site, "http://127.0.0.1:3469"].includes(serverEnv.publicSiteUrl));
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".adson-e11-20261214-v1");
  if (existsSync(marker)) return;
  const art = await assets(payload, dir);
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const req = { transactionID };
  try {
    await insert(payload, req, art);
    await banner(payload, req);
    await payload.db.commitTransaction(transactionID);
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID);
    throw error;
  }
  writeFileSync(marker, "Ertıp E11 2026-12-14\n", { flag: "wx" });
}

if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await publish(payload);
  } catch (err) {
    console.error(
      "Test catalog import rolled back",
      err.name,
      err.code || "",
      String(err.stack)
        .split("\n")
        .find((l) => l.includes("import.mjs")),
    );
    process.exitCode = 1;
  } finally {
    await payload.destroy();
  }
}
