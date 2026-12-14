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
const { items, files } = JSON.parse(read("./manifest.json"));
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
      const temp = src + ".chair-film-" + process.pid;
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

const captions = {
  "Comfort VIP": {
    tr: "Comfort VIP’nin sırt ve kol destekleri, yumuşak döşemesi ve döşemeyle aynı renkteki tabanı.",
    en: "The Comfort VIP chair’s backrest and armrests, soft upholstery and colour-matched base.",
  },
  Luxury: {
    tr: "Luxury’nin dikişli döşemesi, tek parça bacak desteği ve döşemeyle aynı renkteki tabanı.",
    en: "The Luxury chair’s stitched upholstery, one-piece leg support and colour-matched base.",
  },
  Elegance: {
    tr: "Elegance’ın iki parçalı bacak desteği, yan bağlantılı kolçakları ve döşeme renkleri.",
    en: "The Elegance chair’s two-piece leg support, side-mounted armrests and upholstery colours.",
  },
};
const kinds = {
  landscape: ["Yatay ürün filmi", "Landscape product film"],
  portrait: ["Dikey ürün filmi", "Portrait product film"],
  poster: ["Film kapağı", "Film poster"],
};
export async function publish(payload) {
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".chairs-localized-20261214-v1");
  if (existsSync(marker)) return;
  const products = { ...opts, collection: "products" };
  const register = await prepare(payload, dir);
  const jobs = [];
  for (const row of items) {
    const { slug, model } = row;
    const { docs } = await payload.find({
      ...products,
      where: { slug: { equals: slug }, _status: { equals: "published" } },
      limit: 2,
    });
    assert.equal(docs.length, 1, slug);
    const id = docs[0].id,
      localized = {};
    for (const locale of locales) {
      const assets = { duration: 25 };
      for (const [key, n] of Object.entries(row.locales[locale])) {
        const info = (lang, i) => ({
          alt: [model, kinds[key][i], locale.toUpperCase()].join(" · "),
          ...(key === "poster" ? {} : { caption: captions[model][lang] }),
        });
        assets[key] = await register(files[n], n, info("tr", 0), info("en", 1));
      }
      localized[locale] = assets;
    }
    jobs.push({ id, slug, model, localized });
  }
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const req = { transactionID };
  try {
    for (const { id, slug, localized, model } of jobs) {
      const get = (locale, draft = false) =>
        payload.findByID({ ...products, id, locale, req, draft });
      assert.equal(
        (await get("tr", true))._status,
        "published",
        "Preserve drafts",
      );
      const before = { tr: await get("tr"), en: await get("en") };
      for (const locale of locales) {
        const doc = before[locale];
        assert.equal(doc.slug, slug);
        assert.equal(doc._status, "published");
        assert(!doc.promoFilm && !doc.promoFilmMobile && !doc.promoFilmPoster);
        assert(!doc.filmCaption || doc.filmCaption === captions[model][locale]);
        if (Object.values(doc.localizedFilm || {}).some(Boolean)) {
          assert.deepEqual(doc.localizedFilm, localized[locale]);
          continue;
        }
        await payload.update({
          ...products,
          id,
          req,
          locale,
          overrideLock: false,
          draft: false,
          data: {
            mainImage: doc.mainImage,
            catalogImage: doc.catalogImage,
            gallery: doc.gallery,
            localizedFilm: localized[locale],
            showProductFilm: true,
            filmAnimation: true,
            _status: "published",
          },
        });
      }
      for (const locale of locales) {
        const doc = await get(locale);
        assert.deepEqual(doc, {
          ...before[locale],
          localizedFilm: localized[locale],
          showProductFilm: true,
          filmAnimation: true,
          updatedAt: doc.updatedAt,
        });
      }
    }
    await payload.db.commitTransaction(transactionID);
  } catch (e) {
    await payload.db.rollbackTransaction(transactionID);
    throw e;
  }
  writeFileSync(marker, "Ertıp chair films\n", { flag: "wx" });
  console.log("Localized films registered and verified for three chairs.");
}
if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await publish(payload);
  } catch (err) {
    console.error(
      "Chair film import skipped",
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
