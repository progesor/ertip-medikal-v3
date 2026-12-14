import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import { serverEnv } from "../../src/lib/config/env.ts";
const entries = JSON.parse(
  readFileSync(new URL("./seo.json", import.meta.url), "utf8"),
);
const hash = (s) => createHash("sha256").update(s.trim()).digest("hex");
export async function publish(payload) {
  const staging = serverEnv.publicSiteUrl === "https://ertip.progesor.net";
  assert(staging || serverEnv.publicSiteUrl === "http://127.0.0.1:3469");
  const marker = path.join(
    payload.collections.media.config.upload.staticDir,
    ".seo-reviewed-1214-v1",
  );
  if (staging && existsSync(marker)) return;
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const req = { transactionID };
  let count = 0;
  const skipped = [];
  try {
    for (const { collection, slug, locale, fields, source } of entries) {
      const opts = {
        collection,
        locale,
        fallbackLocale: false,
        req,
        overrideAccess: true,
        depth: 0,
      };
      const doc = (
        await payload.find({
          ...opts,
          where: { slug: { equals: slug } },
          limit: 1,
          draft: true,
        })
      ).docs[0];
      if (!doc || doc._status !== "published" || doc.slug !== slug) {
        skipped.push([locale, slug]);
        continue;
      }
      const meta = { ...doc.meta };
      let changed = false;
      for (const [key, value] of Object.entries(fields)) {
        const existing = meta[key]?.trim();
        if (existing === value) continue;
        if (existing && (!source || source[key] !== hash(existing))) {
          skipped.push([locale, slug, key]);
          continue;
        }
        meta[key] = value;
        changed = true;
      }
      if (!changed) continue;
      const data = { meta, slug, _status: "published" };
      if (collection === "products") {
        assert(!doc.triggerVariantGeneration);
        data.gallery = doc.gallery;
      }
      const written = await payload.update({ ...opts, id: doc.id, data });
      assert.equal(written.slug, slug);
      assert.equal(written.title, doc.title);
      assert.equal(written.meta.title, meta.title);
      assert.equal(written.meta.description, meta.description);
      assert.equal(written.meta.image, doc.meta?.image);
      if (collection === "products") {
        assert.deepEqual(written.variants, doc.variants);
        assert.equal(written.description, doc.description);
        assert.deepEqual(written.gallery, doc.gallery);
      } else assert.deepEqual(written.layout, doc.layout);
      count++;
    }
    if (staging) await payload.db.commitTransaction(transactionID);
    else await payload.db.rollbackTransaction(transactionID);
  } catch (e) {
    await payload.db.rollbackTransaction(transactionID);
    throw e;
  }
  console.log("SEO entries updated", count, "protected", skipped);
  if (staging)
    writeFileSync(marker, JSON.stringify({ count, skipped }), { flag: "wx" });
}
if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try {
    await publish(payload);
  } catch (err) {
    console.error(
      "Staging SEO update rolled back",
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
