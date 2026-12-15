import { readFile } from "node:fs/promises";
import path from "node:path";
import type { MigrateUpArgs } from "@payloadcms/db-postgres";
import {
  loadImageOptimizationSettings,
  optimizeMediaDocument,
} from "../lib/imageOptimization/server";

// One-time CMS data change. Match the product and its old cover so that an
// independent editor's choice is never replaced on a later restore or deploy.
const covers = [
  {
    id: 95,
    slug: "elegance-hair-transplant-and-aesthetic-treatment-chair",
    file: "ertip-elegance-bordo-vitrin-20261215.webp",
    old: "ertip-95-20261214.webp",
    alt: [
      "Ertıp Elegance çok amaçlı medikal koltuk, bordo döşeme",
      "Ertıp Elegance multipurpose medical chair with burgundy upholstery",
      "Poltrona médica multifuncional Ertıp Elegance com estofamento bordô",
      "Sillón médico multifuncional Ertıp Elegance con tapizado burdeos",
    ],
  },
  {
    id: 97,
    slug: "medical-operator-stool-with-t-shaped-backrest",
    file: "ertip-t-mavi-vitrin-20261215.webp",
    old: "ertip-97-20261214.webp",
    alt: [
      "Mavi oturaklı, T sırt destekli ve krom ayaklı medikal hekim taburesi",
      "Medical stool with blue seat, T-shaped backrest and chrome base",
      "Mocho clínico com assento azul, encosto em T e base cromada",
      "Taburete médico con asiento azul, respaldo en T y base cromada",
    ],
  },
  {
    id: 98,
    slug: "medical-operator-stool-with-oval-backrest",
    file: "ertip-oval-acik-yesil-vitrin-20261215.webp",
    old: "ertip-98-20261214.webp",
    alt: [
      "Açık yeşil döşemeli, oval sırt destekli ve krom ayaklı medikal hekim taburesi",
      "Medical stool with light green upholstery, oval backrest and chrome base",
      "Mocho clínico com estofamento verde-claro, encosto oval e base cromada",
      "Taburete médico con tapizado verde claro, respaldo ovalado y base cromada",
    ],
  },
  {
    id: 99,
    slug: "backless-medical-operator-stool",
    file: "ertip-sirtsiz-turuncu-vitrin-20261215.webp",
    old: "ertip-99-20261214.webp",
    alt: [
      "Turuncu oturaklı, krom ayaklı ve sırt desteksiz medikal hekim taburesi",
      "Backless medical stool with orange seat and chrome base",
      "Mocho clínico sem encosto com assento laranja e base cromada",
      "Taburete médico sin respaldo con asiento naranja y base cromada",
    ],
  },
] as const;

export async function up({ payload, req }: MigrateUpArgs): Promise<void> {
  const productOptions = {
    collection: "products",
    locale: "tr",
    fallbackLocale: false,
    depth: 0,
    req,
  } as const;
  const media = { collection: "media", depth: 0, locale: "tr", req } as const;
  for (const { id, slug, file, old, alt } of covers) {
    const {
      docs: [product],
    } = await payload.find({
      ...productOptions,
      where: {
        and: [
          { id: { equals: id } },
          { slug: { equals: slug } },
          { _status: { equals: "published" } },
        ],
      },
      select: { catalogImage: true },
      limit: 1,
    });
    if (typeof product?.catalogImage !== "number") continue;
    const previous = await payload.findByID({
      ...media,
      id: product.catalogImage,
    });
    if (previous.filename !== old) continue;
    const latest = await payload.findByID({
      ...productOptions,
      id,
      draft: true,
    });
    if (latest._status !== "published" || latest.catalogImage !== previous.id)
      continue;

    const data = await readFile(
      path.resolve(process.cwd(), "src/migrations/assets/20261215", file),
    );
    const image = await payload.create({
      ...media,
      data: { alt: alt[0] },
      file: { name: file, mimetype: "image/webp", size: data.length, data },
      overwriteExistingFiles: false,
    });
    for (const [i, locale] of (["en", "pt-br", "es"] as const).entries()) {
      await payload.update({
        ...media,
        id: image.id,
        locale,
        data: { alt: alt[i + 1] },
      });
    }

    const { settings, currentFingerprint } =
      await loadImageOptimizationSettings(payload);
    if (settings.enabled && settings.status !== "running") {
      const result = await optimizeMediaDocument({
        media: image,
        settings,
        fingerprint: currentFingerprint,
        force: false,
      });
      if (result.error) payload.logger.warn(result.error);
    }

    // Update through Payload so the new cover is also recorded in version history.
    await payload.update({
      ...productOptions,
      id,
      data: { catalogImage: image.id, _status: "published" },
    });
  }
}

export async function down(): Promise<void> {
  // The previous covers remain in the library. Preserve subsequent CMS edits.
}
