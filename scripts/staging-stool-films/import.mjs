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
      const temp = src + ".stool-film-" + process.pid;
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

const kinds = {
  landscape: ["Yatay ürün filmi", "Landscape product film"],
  portrait: ["Dikey ürün filmi", "Portrait product film"],
  poster: ["Film kapağı", "Film poster"],
};
export async function publish(payload) {
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".stools-film-en-20261214-v1");
  if (existsSync(marker)) return;
  const products = { ...opts, collection: "products" };
  const register = await prepare(payload, dir);
  const jobs = [];
  for (const row of items) {
    const { slug } = row;
    const { docs } = await payload.find({
      ...products,
      where: { slug: { equals: slug }, _status: { equals: "published" } },
      limit: 2,
    });
    assert.equal(docs.length, 1, slug);
    const id = docs[0].id;
    const fields = {
      landscape: "promoFilm",
      portrait: "promoFilmMobile",
      poster: "promoFilmPoster",
    };
    const links = {
      filmDuration: 20,
      showProductFilm: true,
      filmAnimation: true,
    };
    for (const [key, n] of Object.entries(row.assets)) {
      const info = (lang, i) => ({
        alt: [row.titles[i], kinds[key][i]].join(" · "),
        ...(key === "poster" ? {} : { caption: row[lang] }),
      });
      links[fields[key]] = await register(
        files[n],
        n,
        info("tr", 0),
        info("en", 1),
      );
    }
    jobs.push({ id, slug, links });
  }
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const req = { transactionID };
  try {
    for (const { id, slug, links } of jobs) {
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
        assert(!Object.values(doc.localizedFilm || {}).some(Boolean));
        for (const field of ["promoFilm", "promoFilmMobile", "promoFilmPoster"])
          assert(!doc[field] || doc[field] === links[field]);
      }
      const doc = before.tr;
      if (!Object.entries(links).every(([k, v]) => doc[k] === v))
        await payload.update({
          ...products,
          id,
          req,
          overrideLock: false,
          draft: false,
          data: {
            mainImage: doc.mainImage,
            catalogImage: doc.catalogImage,
            gallery: doc.gallery,
            ...links,
            _status: "published",
          },
        });
      for (const locale of locales) {
        const after = await get(locale);
        assert.deepEqual(after, {
          ...before[locale],
          ...links,
          updatedAt: after.updatedAt,
        });
      }
    }
    await payload.db.commitTransaction(transactionID);
  } catch (e) {
    await payload.db.rollbackTransaction(transactionID);
    throw e;
  }
  writeFileSync(marker, "Ertıp stool films\n", { flag: "wx" });
  console.log("Common films registered and verified for three stools.");
}
if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await publish(payload);
  } catch (err) {
    console.error(
      "Stool film import skipped",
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
