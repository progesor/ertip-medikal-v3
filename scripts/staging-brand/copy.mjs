import { Client } from "pg";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";

const languages = ["tr", "en"];
const fields = {
  products: [
    "title",
    "description",
    "shortDescription",
    "specs",
    "meta",
    "accessoryTitle",
    "studioDetails",
    "visualGuides",
    "closeUpTitle",
    "closeUpDescription",
    "filmTitle",
    "filmDescription",
    "filmCaption",
  ],
  media: ["alt", "caption"],
  pages: ["title", "meta", "layout"],
  news: ["title", "content", "excerpt", "meta"],
  categories: [
    "title",
    "description",
    "catalogHeading",
    "menuLabel",
    "menuCaption",
    "meta",
  ],
  "news-categories": ["title"],
  "site-settings": ["header", "footer", "floatingAction"],
  "main-menu": ["items"],
};
const globals = new Set(["site-settings", "main-menu"]);
const versioned = new Set(["products", "news", "pages"]);
const protectedKey =
  /id$|^_.*|^key$|slug|href|url|link$|filename|email|^phone$|^type$|blockType|^className$|^style$|^code$|^sku|^path$|^target$|^reference$|^icon$|^src$|^relationTo$|^format$|^version$|^mimeType$|^anchor$|^html$|^external|^social/i;
export function brand(value) {
  if (typeof value !== "string") return value;
  // Never change a web address, email address, file path or technical identifier.
  return value.replace(
    /(?:https?:\/\/|mailto:|www\.)[^\s<>"']+|[\w.+%-]+@[\w.-]+|(?<![\p{L}\p{N}_.@/#\\-])ert[iıİ]p(?![\p{L}\p{N}_/@\\-]|\.[a-z0-9])/giu,
    (word) => (word.length === 5 ? "Ertıp" : word),
  );
}
function transform(value) {
  if (Array.isArray(value)) return value.map(transform);
  if (!value || typeof value !== "object") return brand(value);
  if (value.type === "code" || value.type === "code-highlight") return value;
  return Object.fromEntries(
    Object.entries(value).map(([k, v]) => [
      k,
      protectedKey.test(k) ? v : transform(v),
    ]),
  );
}
function changes(collection, doc) {
  const data = {};
  for (const key of fields[collection]) {
    const old = doc[key];
    if (!old) continue;
    const updated = transform(old);
    if (!isDeepStrictEqual(updated, old)) data[key] = updated;
  }
  return data;
}
const opts = { depth: 0, overrideAccess: true, fallbackLocale: false };
export async function normalizeCopy(payload) {
  const totals = {};
  for (const collection of Object.keys(fields)) {
    let updated = 0;
    const global = globals.has(collection),
      versions = versioned.has(collection);
    const lookup = async (id, locale, req, draft = false) =>
      global
        ? payload.findGlobal({ ...opts, slug: collection, locale, req })
        : payload.findByID({ ...opts, collection, locale, id, req, draft });
    const ids = new Set();
    for (const locale of languages) {
      const docs = global
        ? [await lookup(0, locale)]
        : (
            await payload.find({
              ...opts,
              collection,
              locale,
              pagination: false,
              limit: 0,
              sort: "id",
              ...(versions
                ? { where: { _status: { equals: "published" } } }
                : {}),
            })
          ).docs;
      for (const doc of docs)
        if (Object.keys(changes(collection, doc)).length) ids.add(doc.id);
    }
    for (const id of ids) {
      const transactionID = await payload.db.beginTransaction({
        isolationLevel: "repeatable read",
      });
      assert(transactionID);
      const req = { transactionID };
      try {
        const old = {
          tr: await lookup(id, "tr", req),
          en: await lookup(id, "en", req),
        };
        if (
          versions &&
          ((await lookup(id, "tr", req, true))._status !== "published" ||
            old.tr._status !== "published")
        ) {
          console.log("Preserved unpublished document", collection, id);
          await payload.db.rollbackTransaction(transactionID);
          continue;
        }
        const expected = {};
        for (const locale of languages) {
          const data = changes(collection, old[locale]);
          expected[locale] = { ...old[locale], ...data };
          if (!Object.keys(data).length) continue;
          const args = {
            ...opts,
            locale,
            req,
            overrideLock: false,
            draft: false,
          };
          if (versions) data._status = "published";
          if (collection === "products")
            Object.assign(data, {
              mainImage: old[locale].mainImage,
              catalogImage: old[locale].catalogImage,
              gallery: old[locale].gallery,
            });
          if (global)
            await payload.updateGlobal({ ...args, slug: collection, data });
          else await payload.update({ ...args, collection, id, data });
        }
        for (const locale of languages) {
          const current = await lookup(id, locale, req);
          expected[locale].updatedAt = current.updatedAt;
          if (!isDeepStrictEqual(current, expected[locale])) {
            const keys = Object.keys({
              ...current,
              ...expected[locale],
            }).filter(
              (k) => !isDeepStrictEqual(current[k], expected[locale][k]),
            );
            throw Error(
              "Unexpected change " +
                collection +
                " " +
                id +
                " " +
                locale +
                " " +
                keys.join(","),
            );
          }
        }
        await payload.db.commitTransaction(transactionID);
        updated++;
      } catch (e) {
        await payload.db.rollbackTransaction(transactionID);
        console.error(
          "Preserved record",
          collection,
          id,
          e.name,
          String(e.message).slice(0, 160),
        );
        if (process.env.NEXT_PUBLIC_SITE_URL === "http://127.0.0.1:3469")
          throw e;
      }
    }
    console.log("Ertıp copy", collection, updated, ids.size);
    totals[collection] = [updated, ids.size];
  }
  return totals;
}

export async function updateOverrides(databaseUri) {
  const client = new Client({ connectionString: databaseUri });
  await client.connect();
  try {
    if (
      !(
        await client.query(
          "SELECT to_regclass('public.ertip_ui_text_overrides') AS existing",
        )
      ).rows[0].existing
    )
      return;
    await client.query("BEGIN");
    const { rows } = await client.query(
      "SELECT locale, data FROM public.ertip_ui_text_overrides WHERE locale IN ('tr','en') FOR UPDATE",
    );
    for (const { locale, data } of rows) {
      if (!data || typeof data !== "object" || Array.isArray(data)) continue;
      const next = Object.fromEntries(
        Object.entries(data).map(([k, v]) => [k, brand(v)]),
      );
      if (!isDeepStrictEqual(data, next))
        await client.query(
          "UPDATE public.ertip_ui_text_overrides SET data = $1::jsonb,updated_at=NOW() WHERE locale=$2",
          [JSON.stringify(next), locale],
        );
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK");
    throw e;
  } finally {
    await client.end();
  }
}
