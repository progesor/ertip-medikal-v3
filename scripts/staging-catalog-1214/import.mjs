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
const { covers, slugs, hidden } = JSON.parse(read("./manifest.json"));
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

const site = "https://ertip.progesor.net";
const kit = [
  "Ertıp Crown FUE mikromotor, çelik penset ve kutulu FUE punch",
  "Ertıp Crown FUE micromotor, steel forceps and boxed FUE punch",
];
const alternate = {
  box: kit,
  signed: [
    "Ertıp tabelalı üretim binası, temsili görsel",
    "Illustration of a production building with the Ertıp sign",
  ],
  "forceps-tr": [
    "Saç ekim pensetleri için AB kalite güvence sertifikası, Türkçe",
    "EU quality assurance certificate for hair transplant forceps, Turkish",
  ],
  "forceps-en": [
    "Saç ekim pensetleri için AB kalite güvence sertifikası, İngilizce",
    "EU quality assurance certificate for hair transplant forceps, English",
  ],
  tse: [
    "TSE Hizmet Yeterlilik Belgesi",
    "TSE Service Qualification Certificate",
  ],
};
async function prepareAll(payload, dir) {
  const register = await prepare(payload, dir),
    art = {};
  for (const [id, [file, tr, en]] of Object.entries({
    ...covers,
    ...Object.fromEntries(
      Object.entries(alternate).map(([k, alts]) => [k, [null, ...alts]]),
    ),
  })) {
    if (
      id === "22" &&
      !(
        await payload.find({
          ...opts,
          collection: "products",
          where: { id: { equals: 22 }, _status: { equals: "published" } },
          limit: 1,
        })
      ).totalDocs
    )
      continue;
    const ext = id === "tse" || id.includes("-") ? "jpg" : "webp";
    const name = "ertip-" + id + "-20261214." + ext;
    art[id] = await register(
      file || "catalog-20261214/" + name,
      name,
      { alt: tr },
      { alt: en },
    );
  }
  return art;
}
const rich = (...texts) => ({
  root: {
    type: "root",
    direction: null,
    format: "",
    indent: 0,
    version: 1,
    children: texts.map((text, i) => ({
      type: "paragraph",
      format: "",
      indent: 0,
      version: 1,
      direction: null,
      textStyle: "",
      textFormat: 0,
      children: [
        {
          type: "text",
          text,
          style: "",
          detail: 0,
          format: i ? 2 : 0,
          mode: "normal",
          version: 1,
        },
      ],
    })),
  },
});
const content = (en, image) => ({
  blockType: "mediaText",
  blockName: en ? "Manufacturing" : "Üretim",
  eyebrow: en ? "İstanbul" : "İstanbul",
  title: en
    ? "How we develop our instruments"
    : "Aletlerimizi nasıl geliştiriyoruz?",
  content: en
    ? rich(
        "A change in the grip of a pair of forceps or the shape of a punch tip often starts with a conversation with a clinical team. In İstanbul, our product development and manufacturing teams use this feedback to refine the instruments we make.",
        "The factory image is illustrative.",
      )
    : rich(
        "Bir pensetin kavrama yüzeyini ya da bir punch’ın uç şeklini geliştirirken klinik ekiplerinin deneyimlerinden yararlanıyoruz. İstanbul’daki tasarım ve üretim ekibimiz, sahadan gelen önerileri yeni modeller üzerinde değerlendiriyor.",
        "Fabrika görseli temsilidir.",
      ),
  image,
  layoutMode: "split",
  columnRatio: "mediaOneThird",
  imagePosition: "right",
  verticalAlignment: "center",
  imageFit: "contain",
  imageRatio: "auto",
  contentWidth: "standard",
  contentAlignment: "left",
  theme: "light",
});
async function pages(payload, req, art) {
  const filenames = new Map();
  async function file(id) {
    if (!id) return "";
    if (!filenames.has(id))
      filenames.set(
        id,
        (await payload.findByID({ ...media, id, req })).filename,
      );
    return filenames.get(id);
  }
  const page = { ...opts, collection: "pages", req };
  for (const [id, slug] of [
    [1, "about-us"],
    [4, "home"],
    [5, "certificates"],
    [7, "contact"],
  ]) {
    const latest = await payload.findByID({ ...page, id, draft: true });
    assert.equal(latest._status, "published", "page has draft " + id);
    assert.equal(latest.slug, slug);
    for (const locale of locales) {
      const en = locale === "en",
        get = () => payload.findByID({ ...page, id, locale });
      const doc = await get(),
        layout = structuredClone(doc.layout);
      assert(doc.slug && doc._status === "published");
      if (id === 7) {
        const forms = layout.filter((b) => b.blockType === "contactForm");
        assert(forms.length);
        for (const form of forms) {
          const labels = (form.departments || []).filter((x) =>
            x.label?.trim(),
          );
          form.departments = labels.length
            ? labels.filter((x) => !/bayilik|distribut|dealer/i.test(x.label))
            : (en
                ? ["Sales", "Technical support"]
                : ["Satış", "Teknik destek"]
              ).map((label) => ({ label }));
          if (/bayilik|distribut|dealer/i.test(form.description || ""))
            form.description = en
              ? "Contact us about Ertıp Medikal products or for technical support."
              : "Ertıp Medikal ürünleri veya teknik destek için ekibimizle iletişime geçebilirsiniz.";
        }
      } else if (id === 1 || id === 4) {
        const story = [];
        for (const b of layout)
          if (
            b.blockType === "mediaText" &&
            ["ertip-home-about.webp", "hero-product1.png"].includes(
              await file(b.image),
            )
          )
            story.push(b);
        assert.equal(story.length, 1, "Crown story count");
        Object.assign(story[0], {
          image: art.box,
          ...(id === 4
            ? { columnRatio: "mediaOneThird", layoutMode: "split" }
            : {}),
          imageRatio: "auto",
          imageFit: "contain",
        });
        if (id === 1) {
          const pos = layout.findIndex((b) => b.blockType === "timeline");
          layout.splice(
            pos < 0 ? layout.length : pos,
            0,
            content(en, art.signed),
          );
        }
      } else {
        const grid = layout.find((b) => b.blockType === "certificateGrid");
        const byName = new Map();
        for (const d of grid.certificates) {
          const key = await file(d.image);
          if (key === "iso_13485.png" || /capillus/i.test(d.name)) continue;
          byName.set(key, d);
        }
        const out = [];
        const add = (
          image,
          name,
          documentLanguage,
          documentGroup = "products",
          issuer = "UDEM",
          description = null,
        ) =>
          out.push({
            image,
            name,
            issuer,
            documentLanguage,
            documentGroup,
            description,
          });
        const take = (key, name, lang, group = "products", description) => {
          const row = byName.get(key + ".jpg");
          assert(row, key);
          byName.delete(key + ".jpg");
          out.push({
            ...row,
            name,
            documentLanguage: lang,
            documentGroup: group,
            ...(description ? { description, issuer: "UDEM" } : {}),
          });
        };
        const langs = en ? ["en", "tr"] : ["tr", "en"];
        for (const iso of ["13485", "9001"])
          for (const lang of langs)
            take("iso_" + iso + "_" + lang, "ISO " + iso, lang, "quality");
        for (const lang of langs)
          add(
            art["forceps-" + lang],
            en
              ? "Hair Transplant Forceps · EU Quality Assurance"
              : "Saç Ekim Pensetleri · AB Kalite Güvence Sertifikası",
            lang,
          );
        take(
          "chiller_ce",
          en ? "Graft Cooler CE Certificate" : "Greft Soğutucu CE Belgesi",
          "en",
        );
        const archive = en
          ? "Archive copy. The date of expiry printed on this document is 27 May 2024."
          : "Arşiv belgesi. Belge üzerinde yazan son geçerlilik tarihi 27 Mayıs 2024’tür.";
        for (const lang of langs)
          take(
            lang === "tr" ? "ce_en" : "ce_tr",
            en ? "Ertıp FUE Punch CE (Archive)" : "Ertıp FUE Punch CE (Arşiv)",
            lang,
            "products",
            archive,
          );
        take(
          "incuram_ce",
          en
            ? "Incuram Implanter CE (Archive)"
            : "Incuram İmplanter CE (Arşiv)",
          "en",
          "products",
          archive,
        );
        const tse = byName.get("tse.jpg");
        assert(tse);
        byName.delete("tse.jpg");
        out.push({
          ...tse,
          image: art.tse,
          documentLanguage: "tr",
          documentGroup: "quality",
          issuer: "TSE",
          name: en
            ? "TSE Service Qualification Certificate"
            : "TSE Hizmet Yeterlilik Belgesi",
        });
        grid.certificates = [...out, ...byName.values()];
        assert(grid.certificates.length >= 22);
      }
      await payload.update({
        ...page,
        id,
        locale,
        data: { layout, slug: doc.slug, _status: "published" },
      });
      const check = await get();
      assert.equal(check.slug, doc.slug);
      assert.deepEqual(
        check.layout.map((x) => x.blockType),
        layout.map((x) => x.blockType),
      );
      if (id === 5)
        assert.equal(
          check.layout.find((x) => x.blockType === "certificateGrid")
            .certificates.length,
          layout.find((x) => x.blockType === "certificateGrid").certificates
            .length,
        );
      if (id === 1 || id === 4)
        assert(check.layout.some((b) => b.image === art.box));
    }
  }
}

async function catalog(payload, req, art) {
  const products = { ...opts, collection: "products", req };
  const categories = { ...opts, collection: "categories", req };
  const byId = (id, locale = "tr", draft = false) =>
    payload.findByID({ ...products, id, locale, draft });
  const category = (id, locale = "tr") =>
    payload.findByID({ ...categories, id, locale });
  const rows = (
    await payload.find({
      ...products,
      where: { _status: { equals: "published" } },
      pagination: false,
      sort: ["_order", "id"],
      select: { _order: true, slug: true, category: true },
    })
  ).docs;
  const all = new Map(rows.map((row) => [row.id, row]));
  const current = (id) => all.get(id);
  const patches = new Map();
  function plan(id, data) {
    if (!current(id)) throw Error("Missing published product " + id);
    if (slugs[id])
      assert.equal(current(id).slug, slugs[id], "Unexpected product id " + id);
    patches.set(id, { ...patches.get(id), ...data });
  }
  for (const id of hidden) if (current(id)) plan(id, { _status: "draft" });
  for (const id of Object.keys(covers))
    if (current(+id)) plan(+id, { catalogImage: art[id] });
  plan(39, { category: [12] });
  for (const locale of locales) {
    const doc = await category(12, locale);
    assert.equal(doc.parent, 11);
    await payload.update({
      ...categories,
      id: 12,
      locale,
      data: {
        title:
          locale === "en"
            ? "Loupes and Protective Eyewear"
            : "Luplar ve Koruyucu Gözlükler",
        slug: doc.slug,
      },
    });
  }
  assert.equal((await category(5)).slug, "fue-micromotors");
  for (const [slug, tr, en, displayOrder, members] of [
    [
      "crown-long-hair-fue",
      "Crown · Uzun Saç FUE",
      "Crown · Long Hair FUE",
      2,
      [4],
    ],
    [
      "fue-micromotor-models",
      "Diğer FUE Mikromotorlar",
      "Other FUE Micromotors",
      5,
      [5, 120, 6, 7, 8],
    ],
  ]) {
    let child = (
      await payload.find({
        ...categories,
        limit: 1,
        where: { slug: { equals: slug } },
      })
    ).docs[0];
    if (!child)
      child = await payload.create({
        ...categories,
        data: {
          slug,
          title: tr,
          parent: 5,
          displayOrder,
          showCatalogImage: false,
        },
      });
    assert.equal(child.parent, 5);
    await payload.update({
      ...categories,
      id: child.id,
      locale: "en",
      data: { title: en, slug },
    });
    for (const id of members.filter(current)) {
      const entry = current(id);
      assert(entry.category.includes(5));
      plan(id, { category: [...new Set([...entry.category, child.id])] });
    }
  }
  const slug = "cts-45-degree-recipient-site-blades";
  const blade = await byId(124);
  assert.equal(blade.slug, slugs[124]);
  assert(blade.category.includes(32) && blade.variants.length === 9);
  const straight = (doc, en) => {
    const title = en
      ? "Straight CTS Single-Use Recipient-Site Blades"
      : "Düz CTS Tek Kullanımlık Kanal Açma Bıçağı";
    return {
      title,
      meta: { ...doc.meta, title },
      specs: [
        {
          key: en ? "Blade angle" : "Uç açısı",
          value: en ? "Straight" : "Düz",
        },
        ...doc.specs,
      ],
    };
  };
  plan(124, straight(blade, false));
  let angled;
  for (const locale of locales) {
    const en = locale === "en",
      doc = await byId(124, locale);
    const title = en
      ? "45° CTS Single-Use Recipient-Site Blades"
      : "45° CTS Tek Kullanımlık Kanal Açma Bıçağı";
    const shortDescription = en
      ? "CTS blades with a 45° angle come in packs of 50. Select the blade width separately."
      : "45° açılı CTS kanal açma bıçakları 50’li paketler hâlinde sunulur. Her paket tek bir bıçak genişliği içerir.";
    const localized = {
      title,
      slug,
      shortDescription,
      description: doc.description,
      specs: [
        { key: en ? "Blade angle" : "Uç açısı", value: "45°" },
        ...doc.specs.map(({ key, value }) => ({ key, value })),
      ],
      meta: { title, description: shortDescription },
    };
    const fields = {
      ...localized,
      mainImage: doc.mainImage,
      catalogImage: doc.catalogImage,
      gallery: doc.gallery.map(({ image }) => ({ image })),
      _status: "published",
    };
    if (!en) {
      assert(
        !(
          await payload.find({
            ...products,
            where: { slug: { equals: slug } },
            draft: true,
          })
        ).totalDocs,
      );
      angled = await payload.create({
        ...products,
        data: {
          ...fields,
          category: doc.category,
          isOriginalErtipProduct: false,
          skuRuleProfile: "manual",
          attributes: doc.attributes.map(({ name, values }) => ({
            name,
            values,
          })),
          variants: doc.variants.map(({ title, combinationKey, isActive }) => ({
            title,
            combinationKey,
            isActive,
          })),
        },
      });
    } else {
      const { gallery } = await byId(angled.id);
      await payload.update({
        ...products,
        id: angled.id,
        locale,
        data: { ...fields, gallery },
      });
    }
  }
  const created = await byId(angled.id);
  assert.equal(created.variants.length, 9);
  assert(!created.variants.some((v) => v.sku));
  all.set(angled.id, created);
  // The storefront and CMS use the same draggable _order field. Only permute occupied positions.
  const hybrid = rows
    .filter((r) => r.category?.includes(19) && /hybrid|hibrit/i.test(r.slug))
    .map((r) => r.id);
  const order = [
    [
      4,
      5,
      120,
      6,
      7,
      8,
      47,
      3,
      48,
      56,
      119,
      ...hybrid,
      49,
      53,
      54,
      55,
      123,
      125,
      13,
      14,
      15,
      16,
      17,
      18,
      9,
      10,
      11,
      12,
      146,
    ],
    [63, 52, 72, 64, 68, 73, 65, 69, 74, 66, 70, 75, 67, 71, 76],
    [79, 80, 81, 82],
    [87, 89, 90, 88],
    [
      103, 115, 105, 100, 101, 102, 104, 106, 107, 108, 109, 110, 111, 112, 113,
      114,
    ],
    [39, 28, 30, 32, 34, 35, 37, 38, 41, 42],
  ];
  const desired = rows.filter((r) => !hidden.includes(r.id)).map((r) => r.id);
  const slots = desired.map((id) => current(id)._order);
  const ins = desired.indexOf(124) + 1;
  const nextKey = current(124)._order + "8";
  assert(nextKey < slots[ins] && !rows.some((r) => r._order === nextKey));
  slots.splice(ins, 0, nextKey);
  desired.splice(ins, 0, created.id);
  assert(slots.every(Boolean) && new Set(slots).size === slots.length);
  for (const group of order) {
    let i = 0;
    const sequence = group.filter((id) => desired.includes(id));
    for (let index = 0; index < desired.length; index++)
      if (sequence.includes(desired[index])) desired[index] = sequence[i++];
  }
  for (const [i, id] of desired.entries())
    if (current(id)._order !== slots[i]) plan(id, { _order: slots[i] });
  for (const [id, patch] of patches) {
    const before = await byId(id);
    const newest = await byId(id, "tr", true);
    assert.equal(newest._status, "published", "Draft exists for " + id);
    const update = async (locale, doc, changes) => {
      await payload.update({
        ...products,
        id,
        locale,
        data: {
          slug: doc.slug,
          mainImage: doc.mainImage,
          catalogImage: doc.catalogImage,
          gallery: doc.gallery,
          _status: "published",
          ...changes,
        },
      });
    };
    await update("tr", before, patch);
    if (id === 124) {
      const english = await byId(id, "en");
      await update("en", english, straight(english, true));
    }
    const after = await byId(id);
    for (const key of [
      "slug",
      "mainImage",
      "gallery",
      "variants",
      "optionGalleries",
      "promoFilm",
      "localizedFilm",
      "sku",
    ])
      assert.deepEqual(after[key], before[key], key + " changed on " + id);
    for (const [k, v] of Object.entries(patch))
      if (k !== "specs")
        assert.deepEqual(after[k], v, "Product " + id + " " + k);
  }
  const visible = (
    await payload.find({
      ...products,
      where: { _status: { equals: "published" } },
      pagination: false,
      sort: ["_order", "id"],
      select: { slug: true },
    })
  ).docs.map((o) => o.id);
  assert.deepEqual(visible, desired, "Unexpected catalog order");
  console.log(
    "Verified " +
      visible.length +
      " visible products, including CTS " +
      created.id,
  );
}

export async function publish(payload) {
  assert([site, "http://127.0.0.1:3469"].includes(serverEnv.publicSiteUrl));
  const dir = payload.collections.media.config.upload.staticDir;
  const marker = path.join(dir, ".catalog-staging-20261214-v1");
  if (existsSync(marker)) return;
  const art = await prepareAll(payload, dir);
  const transactionID = await payload.db.beginTransaction({
    isolationLevel: "repeatable read",
  });
  assert(transactionID);
  const req = { transactionID };
  try {
    await catalog(payload, req, art);
    await pages(payload, req, art);
    await payload.db.commitTransaction(transactionID);
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID);
    throw error;
  }
  writeFileSync(marker, "Ertıp catalog 2026-12-14\n", { flag: "wx" });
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
