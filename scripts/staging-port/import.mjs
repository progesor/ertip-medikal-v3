import assert from "node:assert/strict";
import sharp from "sharp";
import { existsSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getPayload } from "payload";
import { serverEnv } from "../../src/lib/config/env.ts";
import { getProtectedMediaSnapshot } from "../../src/lib/security/protectedMedia.ts";
import { loadImageOptimizationSettings, optimizeMediaDocument } from "../../src/lib/imageOptimization/server.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const manifest = JSON.parse(readFileSync(path.join(root, "scripts/staging-port/manifest.json"), "utf8"));
const opts = { locale: "tr", fallbackLocale: false, depth: 0, overrideAccess: true };
const products = { ...opts, collection: "products" };
const media = { ...opts, collection: "media" };

export async function importPhotos(payload, source = manifest.products) {
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".ertip-port-20261213-v1");
  if (existsSync(marker)) return;
  const restricted = (await getProtectedMediaSnapshot(payload)).ids;
  const current = await loadImageOptimizationSettings(payload);
  const cache = new Map();
  const failed = [];
  let saved = 0;
  async function register(name, enTitle, index) {
    if (cache.has(name)) return cache.get(name);
    assert.equal(name, path.basename(name));
    assert.match(name, /\.webp$/i);
    const data = readFileSync(path.join(root, "public/showroom", name));
    const previous = (await payload.find({ ...media, limit: 1, where: { filename: { equals: name } } })).docs[0];
    const tr = manifest.alt[name];
    assert.ok(tr);
    let record = previous || await payload.create({
      ...media, data: { alt: tr }, overwriteExistingFiles: false,
      file: { name, data, size: data.length, mimetype: "image/webp" },
    });
    assert.equal(record.filename, name);
    assert(!restricted.has(String(record.id)));
    const original = path.join(dir, name);
    const stored = readFileSync(original);
    if (!stored.equals(data)) {
      // Payload processes all WebP files as animated. Only undo that exact
      // transform on this batch's unique media, never overwrite an editor's file.
      const encoded = await sharp(data, { animated: true }).rotate().toBuffer();
      assert(stored.equals(encoded), "Media changed since upload");
      const temp = original + ".port-" + process.pid;
      writeFileSync(temp, data, { flag: "wx" });
      assert(readFileSync(original).equals(stored));
      renameSync(temp, original);
    }
    assert(readFileSync(original).equals(data));
    if (record.filesize !== data.length) {
      record = await payload.update({ ...media, id: record.id, data: { filesize: data.length } });
      assert.equal(record.filesize, data.length);
    }
    const en = await payload.findByID({ ...media, locale: "en", id: record.id });
    if (!en.alt) {
      const alt = manifest.shared[name] || (index ? enTitle + " · Detail " + index : enTitle);
      await payload.update({ ...media, locale: "en", id: record.id, data: { alt } });
    }
    if (current.settings.enabled && current.settings.status !== "running") {
      const result = await optimizeMediaDocument({
        media: record, settings: current.settings, fingerprint: current.currentFingerprint, force: false,
      });
      if (result.error) console.warn("Profile skipped", record.id, result.error);
    }
    cache.set(name, record.id);
    return record.id;
  }
  for (const [slug, { files, old }] of Object.entries(source)) {
    try {
      const published = (await payload.find({ ...products, draft: false, limit: 1,
        where: { and: [{slug:{equals:slug}}, {_status:{equals:"published"}}] } })).docs[0];
      assert(published?.mainImage);
      const id = published.id;
      const latest = () => payload.findByID({ ...products, draft: true, id });
      const draft = await latest();
      assert.equal(draft._status,"published");
      const prev = await payload.findByID({ ...media, id: published.mainImage });
      // Do not replace any photo added since the read-only audit.
      assert([old, files[0]].includes(prev.filename), "Cover changed");
      const english = await payload.findByID({ ...products, locale: "en", id, draft: false });
      assert.equal(english.slug,slug);
      const ids = [];
      for (const [index,name] of files.entries()) ids.push(await register(name, english.title, index));
      const [mainImage,...detail] = ids;
      const original = published.gallery || [];
      const keep = original.filter(r=>!detail.includes(r.image) && r.image!==mainImage);
      const gallery = [...detail.map(image=>original.find(r=>r.image===image) || {image}), ...keep];
      if (published.mainImage===mainImage && JSON.stringify(original.map(r=>r.image))===JSON.stringify(gallery.map(r=>r.image))) continue;
      const fresh=await latest();
      assert.equal(fresh._status,"published");
      assert.equal(draft.updatedAt,fresh.updatedAt);
      const result = await payload.update({ ...products, id, draft:false,
        data:{ mainImage, gallery, _status:"published" } });
      assert.equal(result.mainImage,mainImage);
      assert.deepEqual((result.gallery||[]).map(r=>r.image),gallery.map(r=>r.image));
      for(const k of ["title","slug","sku","promoFilm","catalogImage","galleryLayout","useOptionGalleries"])
        assert.equal(result[k],published[k]);
      const selections = doc=>(doc.variants||[]).map(v=>[v.id,v.sku,v.combinationKey,v.isActive]);
      assert.deepEqual(selections(result),selections(published));
      saved++;
      if (saved%10===0) console.info("Product media",saved);
    } catch (e) {
      failed.push(slug);
      console.error("Photo import skipped",slug,e.name,e.message.slice(0,130));
    }
  }
  if(failed.length) throw Error("Review "+failed.length+" products");
  console.info("Linked product photos",saved,cache.size);
  writeFileSync(marker,"complete",{flag:"wx"});
}

if(serverEnv.publicSiteUrl==="https://ertip.progesor.net"){
 const config=(await import("../../src/payload.config.ts")).default;
 const payload=await getPayload({config});
 try{await importPhotos(payload)}finally{await payload.destroy()}
}
