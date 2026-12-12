import { getPayload } from "payload";
import { existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { serverEnv } from "../../src/lib/config/env.ts";
import { SUPPORTED_IMAGE_MIME_TYPES } from "../../src/lib/imageOptimization/config.ts";
import { loadImageOptimizationSettings, optimizeMediaDocument } from "../../src/lib/imageOptimization/server.ts";

// One-off incremental run over this release's media. Never update source files,
// remove older versions or change any user-configured dimensions or quality.
export async function run(payload) {
  const marker = path.join(payload.collections.media.config.upload.staticDir, ".staged-gallery-profiles-v1");
  if (existsSync(marker)) return;
  const { settings, currentFingerprint } = await loadImageOptimizationSettings(payload);
  if (!settings.enabled || settings.status === "running") {
    console.info("Image optimization disabled or already running");
    return;
  }
  const { docs } = await payload.find({
    collection: "media", overrideAccess: true, depth: 0, pagination: false,
    select: { filename: true, mimeType: true },
    where: {
      and: [
        { mimeType: { in: [...SUPPORTED_IMAGE_MIME_TYPES] } },
        { or: ["ertip-gallery-", "ertip-punch-card-", "ertip-film-", "ertip-home-"]
          .map(prefix => ({ filename: { like: prefix } })) },
      ],
    },
  });
  const items = docs.filter(doc => /^ertip-(gallery-|punch-card-|film-|home-)/.test(doc.filename));
  if (!items.length) throw Error("No staged images");
  console.info("Saved image profiles", settings.format, settings.profiles, items.length);
  let errors = 0;
  let completed = 0;
  for (const media of items) {
    const result = await optimizeMediaDocument({
      media, settings, fingerprint: currentFingerprint, force: false,
    });
    if (result.error) {
      errors++;
      console.warn("Missing profiles", media.id, result.error);
    } else completed++;
  }
  const after = await loadImageOptimizationSettings(payload);
  if (!completed || after.settings.status === "running" || !after.settings.enabled ||
      after.currentFingerprint !== currentFingerprint) return;
  if (!after.settings.activeFingerprint) {
    // A fresh staging installation with only this release prepared is partial.
    // Do not misreport the rest of the media library as ready.
    const total = await payload.count({ collection: "media", overrideAccess: true,
      where: { mimeType: { in: [...SUPPORTED_IMAGE_MIME_TYPES] } } });
    await payload.updateGlobal({
      slug: "imageOptimization", overrideAccess: true,
      data: {
        activeFingerprint: currentFingerprint, optimizationStatus: "partial",
        processedCount: completed, totalCount: total.totalDocs, errorCount: errors, skippedCount: 0,
        lastOptimizedAt: new Date().toISOString(),
        lastMessage: `Yeni galeri ve sayfa görsellerinden ${completed} kayıt hazır. Kitaplığın kalanı için Yeni / Değişenleri Optimize Et seçeneğini kullanabilirsiniz.`,
      },
    });
  }
  console.info("Staged profiles complete", completed, "errors", errors);
  if (!errors) writeFileSync(marker, "complete", { flag: "wx" });
}

if (serverEnv.publicSiteUrl === "https://ertip.progesor.net") {
  const config = (await import("../../src/payload.config.ts")).default;
  const payload = await getPayload({ config });
  try { await run(payload); } finally { await payload.destroy(); }
}
