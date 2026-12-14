import { createHash } from "node:crypto";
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
const { products, categories } = JSON.parse(read("./manifest.json"));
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

const hash = (t) =>
  createHash("sha256").update(t.trim().replace(/\s+/g, " ")).digest("hex");
export async function publish(payload) {
  const staging = serverEnv.publicSiteUrl === "https://ertip.progesor.net";
  assert(staging || serverEnv.publicSiteUrl === "http://127.0.0.1:3469");
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".bilingual-staging-1214-v1");
  if (staging && existsSync(marker)) return;
  const register = await prepare(payload, dir);
  const filename = "bahadir-30-14-10-black.webp";
  const image = await register(
    "bahadir-10/" + filename,
    filename,
    { alt: "Bahadır mikro alet konteyneri, 30 × 14 × 10 cm, siyah kapak" },
    { alt: "Bahadır micro-instrument container, 30 × 14 × 10 cm, black lid" },
  );
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const req = { transactionID };
  const list = async (collection) =>
    (
      await payload.find({
        ...opts,
        collection,
        req,
        pagination: false,
        limit: 0,
        select: { slug: true },
      })
    ).docs;
  const skip = [];
  let count = 0;
  try {
    const cats = await list("categories");
    for (const cat of categories) {
      const id = cats.find((x) => x.slug === cat.slug)?.id;
      assert(id, cat.slug);
      for (const locale of locales) {
        const query = { ...opts, collection: "categories", req, id, locale };
        const old = await payload.findByID(query);
        const data = cat[locale];
        const changed = Object.keys(data).some((k) => old[k] !== data[k]);
        if (!changed) continue;
        const result = await payload.update({ ...query, data });
        assert.equal(result.slug, old.slug);
        assert.equal(result.title, old.title);
        assert.equal(result.description, data.description);
      }
    }
    const all = await list("products");
    for (const item of products) {
      const id = all.find((x) => x.slug === item.slug)?.id;
      if (!id) {
        skip.push(item.slug);
        continue;
      }
      const query = { ...opts, collection: "products", id, req };
      const current = async (locale) =>
        payload.findByID({ ...query, locale, draft: true });
      const old = { tr: await current("tr"), en: await current("en") };
      if (
        locales.some(
          (k) =>
            old[k]._status !== "published" ||
            old[k].slug !== item.slug ||
            !old[k].description ||
            (hash(old[k].description) !== item.source[k] &&
              old[k].description !== item[k]?.description),
        )
      ) {
        skip.push(item.slug);
        continue;
      }
      for (const locale of locales) {
        if (!item[locale]) continue;
        const doc = old[locale];
        const data = { ...item[locale] };
        if (
          data.shortDescription &&
          hash(doc.shortDescription) !== item.source.short
        )
          delete data.shortDescription;
        if (item.codes) {
          const keys = doc.variants.map((v) => v.sku);
          assert.deepEqual(keys, item.codes.split(", "));
          const key = locale === "tr" ? "Ürün Kodları" : "Product codes";
          const present = doc.specs.find((x) => x.key === key);
          if (!present)
            data.specs = doc.specs.concat([{ key, value: item.codes }]);
          else if (present.value !== item.codes) {
            assert.equal(
              present.value,
              "192-017, 192-018, 192-019, 192-010, 192-011",
            );
            data.specs = doc.specs.map((x) =>
              x.key === key ? { ...x, value: item.codes } : x,
            );
          }
        }
        if (item.black && locale === "tr") {
          const key = JSON.stringify([
            ["Ölçü", "30 × 14 × 10 cm"],
            ["Kapak rengi", "Siyah"],
          ]);
          const found = doc.variants.find((x) => x.combinationKey === key);
          if (!found) {
            assert.equal(doc.variants.length, 17);
            assert(
              doc.variants.some(
                (x) => x.combinationKey === key.replace("Siyah", "Yeşil"),
              ),
            );
            assert(
              doc.variants.some(
                (x) => x.combinationKey === key.replace("10 cm", "7 cm"),
              ),
            );
            assert(!doc.variants.some((x) => x.sku === "Y460.10A"));
            data.variants = doc.variants.concat([
              {
                combinationKey: key,
                title: "30 × 14 × 10 cm / Siyah",
                sku: "Y460.10A",
                isActive: true,
                variantImages: [{ image }],
              },
            ]);
          } else {
            assert.equal(found.sku, "Y460.10A");
            assert.equal(found.variantImages[0].image, image);
          }
        }
        if (Object.keys(data).every((k) => data[k] === doc[k])) continue;
        assert(!doc.triggerVariantGeneration);
        const result = await payload.update({
          ...query,
          locale,
          data: {
            ...data,
            slug: doc.slug,
            gallery: doc.gallery,
            _status: "published",
          },
        });
        assert.equal(result.description, data.description);
        assert.equal(result.slug, doc.slug);
        assert.equal(result.title, doc.title);
        assert.equal(result._status, "published");
        if (item.codes) assert.equal(result.specs.at(-1).value, item.codes);
        if (item.black) assert.equal(result.variants.length, 18);
        assert.deepEqual(result.gallery, doc.gallery);
        if (!item.black) assert.deepEqual(result.variants, doc.variants);
        else
          assert.deepEqual(
            result.variants.slice(0, doc.variants.length),
            doc.variants,
          );
        count++;
      }
      if (!staging && count % 20 === 0) console.log("checked", count);
    }
    if (!staging) await payload.db.rollbackTransaction(transactionID);
    else await payload.db.commitTransaction(transactionID);
  } catch (e) {
    await payload.db.rollbackTransaction(transactionID);
    throw e;
  }
  console.log("Catalog copy completed", count, "protected records", skip);
  if (staging)
    writeFileSync(marker, JSON.stringify({ count, skip }), { flag: "wx" });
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
