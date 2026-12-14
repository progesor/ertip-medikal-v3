import assert from "node:assert/strict";
import { getPayload } from "payload";
import { serverEnv } from "../../src/lib/config/env.ts";

const filename = "ertip-signed-20261214.webp";
const previous = {
  tr: "Fabrika görseli temsilidir.",
  en: "The factory image is illustrative.",
};

export async function publish(payload) {
  assert(
    ["https://ertip.progesor.net", "http://127.0.0.1:3469"].includes(
      serverEnv.publicSiteUrl,
    ),
  );
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  try {
    const options = {
      collection: "media",
      req: { transactionID },
      depth: 0,
      fallbackLocale: false,
      overrideAccess: true,
    };
    for (const [locale, before] of Object.entries(previous)) {
      const result = await payload.find({
        ...options,
        locale,
        where: { filename: { equals: filename } },
        limit: 2,
      });
      assert.equal(result.totalDocs, 1);
      const media = result.docs[0];
      if (media.caption !== before) continue;
      const updated = await payload.update({
        ...options,
        locale,
        id: media.id,
        data: { caption: null },
      });
      assert(!updated.caption);
      assert.equal(updated.filename, filename);
      assert.equal(updated.alt, media.alt);
    }
    await payload.db.commitTransaction(transactionID);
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
  } catch (err) {
    console.error(
      "Staging caption edit rolled back",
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
