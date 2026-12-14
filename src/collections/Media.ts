import { preventUsedImageDeletion } from "@/lib/media/usage";
import type { CollectionConfig } from "payload";
import path from "path";
import { getAnonymousMediaReadAccess } from "@/lib/security/protectedMedia";
import { isSupportedImageMimeType, mediaBytesChanged } from "@/lib/imageOptimization/config";
import {
  markImageOptimizationStale,
  removeOptimizedMediaVariants,
} from "@/lib/imageOptimization/server";

async function markRasterMediaChanged({
  id,
  mimeType,
  filename,
  payload,
}: {
  id: number | string;
  mimeType?: string | null;
  filename?: string | null;
  payload: Parameters<typeof markImageOptimizationStale>[0];
}) {
  if (!isSupportedImageMimeType(mimeType)) return;

  try {
    await removeOptimizedMediaVariants(id);
    await markImageOptimizationStale(
      payload,
      `${filename || "Bir görsel"} değişti. Güncel türevleri üretmek için yeni/değişen görseller optimizasyonunu çalıştırın.`,
    );
  } catch (error) {
    payload.logger.error(
      { err: error },
      "Image optimization state could not be marked stale",
    );
  }
}

export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Medya", plural: "Medya kütüphanesi" },
  admin: {
    hideAPIURL: true,
    components: {
      beforeListTable: [
        "/components/admin/MediaUsagePanel#MediaUsagePanel",
        "/components/admin/CollectionViewControls#CollectionViewControls",
      ],
    },
    defaultColumns: ["filename", "alt", "updatedAt"],
    group: "Ürün Yönetimi",
    description:
      "Ürün görsellerini, videoları, belgeleri ve site medyalarını yönetin.",
  },
  access: {
    read: async ({ req, id }) => {
      if (req.user) return true;

      return getAnonymousMediaReadAccess(req.payload, id);
    },
  },
  hooks: {
    beforeDelete: [preventUsedImageDeletion],
    afterRead: [
      ({ doc, req }) => {
        if (req.user || !doc?.url || !doc?.sizes) return doc;

        const sizes = Object.fromEntries(
          Object.entries(doc.sizes).map(([name, size]) => [
            name,
            size && typeof size === "object"
              ? { ...size, url: doc.url }
              : size,
          ]),
        );

        return { ...doc, sizes };
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, operation, req }) => {
        // Localized alt/caption edits must not discard ready public images.
        if (operation === "update" && !mediaBytesChanged(previousDoc, doc, Boolean(req.file))) return doc;
        await markRasterMediaChanged({
          id: doc.id,
          mimeType: doc.mimeType,
          filename: doc.filename,
          payload: req.payload,
        });

        return doc;
      },
    ],
    afterDelete: [
      async ({ doc, req }) => {
        await markRasterMediaChanged({
          id: doc.id,
          mimeType: doc.mimeType,
          filename: doc.filename,
          payload: req.payload,
        });

        return doc;
      },
    ],
  },
  upload: {
    staticDir: path.resolve(process.cwd(), "media"),
    crop: false,
    focalPoint: false,
    pasteURL: false,
    imageSizes: [
      { name: "thumbnail", width: 400, withoutEnlargement: true },
      { name: "card", width: 900, withoutEnlargement: true },
      { name: "hero", width: 1920, withoutEnlargement: true },
    ],
    adminThumbnail: "thumbnail",
    mimeTypes: [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
      "image/gif",
      "image/tiff",
      "video/mp4",
      "video/webm",
      "video/ogg",
      "application/pdf",
    ],
  },
  fields: [
    {
      name: "alt",
      localized: true,
      type: "text",
      required: true,
      label: "Alternatif Metin / Belge Adı",
      admin: {
        description:
          "Görseller için SEO metni; video ve PDF'ler için erişilebilir dosya başlığı olarak kullanılır.",
      },
    },
    {
      name: "caption",
      localized: true,
      type: "text",
      label: "Altyazı (Opsiyonel)",
    },
    {
      name: "editOverview",
      type: "ui",
      admin: {
        components: {
          Field: "/components/admin/GenericEditOverview#GenericEditOverview",
        },
      },
    },
  ],
};
