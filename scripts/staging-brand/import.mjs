import { brand, normalizeCopy, updateOverrides } from "./copy.mjs";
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
      const temp = src + ".brand-" + process.pid;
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

const labels = {
  promoFilm: ["Yatay film", "Landscape film"],
  promoFilmMobile: ["Dikey film", "Portrait film"],
  promoFilmPoster: ["Film kapağı", "Film poster"],
  mainImage: ["Vitrin görseli", "Product photo"],
};
async function linked(payload, collection, id, locale, transactionID) {
  return payload.findByID({
    ...opts,
    collection,
    id,
    locale,
    req: transactionID ? { transactionID } : undefined,
  });
}

export async function publish(payload) {
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".brand-films-20261214-r03");
  if (existsSync(marker)) return;
  const products = { ...opts, collection: "products" };
  const mediaID = new Map(),
    work = [];
  const register = await prepare(payload, dir);
  for (const entry of items) {
    const { slug, fields, from } = entry;
    const result = await payload.find({
      ...products,
      where: { slug: { equals: slug }, _status: { equals: "published" } },
      limit: 2,
    });
    assert.equal(result.docs.length, 1, slug);
    const doc = result.docs[0];
    const en = await linked(payload, "products", doc.id, "en");
    const changes = {};
    for (const [key, name] of Object.entries(fields)) {
      if (!mediaID.has(name)) {
        const metadata = async (language, i, item) => {
          const value = { alt: brand(item.title) + " · " + labels[key][i] };
          if (key === "promoFilm" || key === "promoFilmMobile") {
            const prior = await linked(payload, "media", item[key], language);
            if (prior.caption) value.caption = brand(prior.caption);
          }
          return value;
        };
        mediaID.set(
          name,
          await register(
            files[name],
            name,
            await metadata("tr", 0, doc),
            await metadata("en", 1, en),
          ),
        );
      }
      changes[key] = mediaID.get(name);
    }
    work.push({ id: doc.id, slug, from, changes, seconds: entry.seconds });
  }
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const req = { transactionID };
  const readDoc = (table, id, locale = "tr") =>
    linked(payload, table, id, locale, transactionID);
  const published = async (collection, id) =>
    (await payload.findByID({ ...opts, collection, id, req, draft: true }))
      ._status === "published";
  try {
    for (const { id, slug, from, changes, seconds } of work) {
      const before = {
        tr: await readDoc("products", id),
        en: await readDoc("products", id, "en"),
      };
      const doc = before.tr;
      assert.equal(doc.slug, slug);
      assert(
        doc.showProductFilm &&
          doc.filmAnimation &&
          doc.filmDuration === seconds,
        slug,
      );
      if (Object.keys(changes).every((key) => doc[key] === changes[key]))
        continue;
      assert(await published("products", id), "Draft " + slug);
      for (const [key, n] of Object.entries(from)) {
        if (doc[key] === changes[key]) continue;
        assert.equal(
          (await readDoc("media", doc[key])).filename,
          n,
          slug + " " + key,
        );
      }
      await payload.update({
        ...products,
        req,
        id,
        overrideLock: false,
        draft: false,
        data: {
          mainImage: doc.mainImage,
          catalogImage: doc.catalogImage,
          gallery: doc.gallery,
          ...changes,
          _status: "published",
        },
      });
      for (const locale of locales) {
        const check = await readDoc("products", id, locale);
        assert.deepEqual(check, {
          ...before[locale],
          ...changes,
          updatedAt: check.updatedAt,
        });
      }
    }
    await payload.db.commitTransaction(transactionID);
  } catch (err) {
    await payload.db.rollbackTransaction(transactionID);
    throw err;
  }
  writeFileSync(marker, "Ertıp films R03\n", { flag: "wx" });
  console.log("Product films refreshed in TR and EN.");
}

if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await normalizeCopy(payload);
    await publish(payload);
    await updateOverrides(serverEnv.databaseUri);
  } catch (err) {
    console.error(
      "Media / copy import skipped",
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
