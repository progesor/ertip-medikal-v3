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
const plan = JSON.parse(read("./scene.json"));
const crown = plan.points[0].slug;
const locales = ["tr", "en"];
const opts = {
  locale: "tr",
  fallbackLocale: false,
  depth: 0,
  overrideAccess: true,
};
const media = { ...opts, collection: "media" };
const fields = ["promoFilm", "promoFilmMobile", "promoFilmPoster"];
const priorNames = [
  "ertip-film-crown.mp4",
  "ertip-film-crown-vertical.mp4",
  "ertip-film-crown-poster.jpg",
];
const oldImage = "ertip-home-clinic-1536.webp";
const files = [
  "films/crown.mp4",
  "films/crown-vertical.mp4",
  "films/crown.jpg",
];
const names = [
  "ertip-film-crown-r02.mp4",
  "ertip-film-crown-r02-vertical.mp4",
  "ertip-film-crown-r02-poster.jpg",
];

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
      const temp = src + ".clinic-" + process.pid;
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
  const image = await register(
    plan.image,
    plan.image,
    { alt: plan.tr },
    { alt: plan.en },
  );
  const previews = new Map();
  for (const p of plan.points.filter((p) => p.image))
    previews.set(
      p.slug,
      await register(
        p.image,
        "ertip-room-" + p.image,
        { alt: p.tr.title },
        { alt: p.en.title },
      ),
    );
  const captions = JSON.parse(read("../catalog-assets/films.json"))[crown]
    .captions;
  const film = {};
  for (const [i, field] of fields.entries()) {
    const label = (text, locale) => ({
      alt: "Crown FUE 710-002 · " + text,
      ...(i === 2 ? {} : { caption: captions[locale] }),
    });
    film[field] = await register(
      files[i],
      names[i],
      label(["Yatay film", "Dikey film", "Film kapağı"][i], "tr"),
      label(["Landscape film", "Portrait film", "Poster"][i], "en"),
    );
  }
  return { image, previews, film };
}

export async function publish(payload) {
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".clinic-crown-20261214-r02");
  if (existsSync(marker)) return;
  const { image, previews, film } = await prepare(payload, dir);
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const params = (collection, id, locale = "tr") => ({
    ...opts,
    collection,
    id,
    locale,
    req: { transactionID },
  });
  const file = async (id) =>
    (await payload.findByID(params("media", id))).filename;
  const readDoc = async (collection, id, locale) =>
    payload.findByID(params(collection, id, locale));
  const fresh = async (collection, id) => {
    const draft = await payload.findByID({
      ...params(collection, id),
      draft: true,
    });
    assert.equal(draft._status, "published", "Skip drafts");
  };
  try {
    const products = (
      await payload.find({
        ...opts,
        collection: "products",
        req: { transactionID },
        pagination: false,
        where: {
          slug: { in: plan.points.map((p) => p.slug) },
          _status: { equals: "published" },
        },
      })
    ).docs;
    const lookup = new Map(products.map((p) => [p.slug, p.id]));
    assert.equal(lookup.size, 8);
    const id = lookup.get(crown);
    const pageID = (
      await payload.find({
        ...opts,
        collection: "pages",
        req: { transactionID },
        where: { slug: { equals: "home" }, _status: { equals: "published" } },
        limit: 1,
      })
    ).docs[0].id;
    await fresh("products", id);
    await fresh("pages", pageID);
    const before = {},
      pages = {};
    for (const locale of locales) {
      const item = (before[locale] = await readDoc("products", id, locale));
      assert.equal(item.slug, crown);
      const page = (pages[locale] = await readDoc("pages", pageID, locale));
      assert.equal(page.slug, "home");
      const scene = page.layout[0];
      assert.equal(scene.blockType, "productScene");
      assert.equal(scene.filmProduct, id);
      assert.equal(scene.points.length, scene.image === image ? 8 : 4);
      assert([oldImage, plan.image].includes(await file(scene.image)));
      for (const [i, point] of scene.points.entries())
        assert.equal(lookup.get(plan.points[i].slug), point.product);
    }
    const item = before.tr;
    assert(item.showProductFilm && item.mainImage);
    for (const [i, k] of fields.entries())
      assert([priorNames[i], names[i]].includes(await file(item[k])));
    if (fields.some((k) => item[k] !== film[k])) {
      // Keep published photos even if the most recent historical version predates a media import.
      await payload.update({
        ...params("products", id),
        draft: false,
        overrideLock: false,
        data: {
          ...film,
          mainImage: item.mainImage,
          gallery: item.gallery,
          _status: "published",
        },
      });
    }
    for (const locale of locales) {
      const page = pages[locale];
      const [scene, ...rest] = page.layout;
      if (scene.image === image) continue;
      const points = plan.points.map(({ slug, x, y, ...p }, i) =>
        i < 4
          ? { ...scene.points[i], x, y }
          : {
              product: lookup.get(slug),
              image: previews.get(slug),
              x,
              y,
              ...p[locale],
            },
      );
      const layout = [{ ...scene, image, points }, ...rest];
      await payload.update({
        ...params("pages", pageID, locale),
        draft: false,
        overrideLock: false,
        data: { layout, _status: "published" },
      });
    }
    for (const locale of locales) {
      const actual = await readDoc("products", id, locale);
      assert.deepEqual(actual, {
        ...before[locale],
        ...film,
        updatedAt: actual.updatedAt,
      });
      const page = await readDoc("pages", pageID, locale);
      const scene = page.layout[0];
      const original = pages[locale];
      const previous = original.layout[0];
      assert.equal(scene.image, image);
      assert.equal(scene.points.length, 8);
      for (const [i, p] of plan.points.entries()) {
        const row = scene.points[i];
        assert.equal(row.product, lookup.get(p.slug));
        assert.equal(row.x, p.x);
        assert.equal(row.y, p.y);
        if (i < 4)
          assert.deepEqual(row, { ...previous.points[i], x: p.x, y: p.y });
        else {
          assert.equal(row.image, previews.get(p.slug));
          for (const key of ["title", "description", "feature"])
            assert.equal(row[key], p[locale][key]);
        }
      }
      assert.deepEqual(page, {
        ...original,
        updatedAt: page.updatedAt,
        layout: [
          { ...previous, image, points: scene.points },
          ...original.layout.slice(1),
        ],
      });
    }
    await payload.db.commitTransaction(transactionID);
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID);
    throw error;
  }
  writeFileSync(marker, "Crown R02 and room v3\n", { flag: "wx" });
  console.log("Crown films and clinic scene updated in tr/en");
}

if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await publish(payload);
  } catch (err) {
    console.error(
      "Clinic import skipped",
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
