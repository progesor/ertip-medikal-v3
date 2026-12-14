import type { CollectionConfig } from "payload";
import { metaFields } from "@/fields/meta";
import { slugField } from "@/fields/slug";

export const News: CollectionConfig = {
  slug: "news",
  labels: { singular: "Haber / Duyuru", plural: "Haberler ve Duyurular" },
  admin: {
    hideAPIURL: true,
    useAsTitle: "title",
    group: "İçerik Yönetimi",
    defaultColumns: ["title", "category", "publishedDate", "_status"],
    components: {
      beforeListTable: [
        "/components/admin/CollectionViewControls#CollectionViewControls",
      ],
    },
  },
  versions: { drafts: true },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Haber İçeriği",
          fields: [
            { name: "title", type: "text", required: true, label: "Başlık" },
            { name: "excerpt", type: "textarea", label: "Kısa Özet" },
            {
              name: "content",
              type: "richText",
              required: true,
              label: "Haber metni",
            },
          ],
        },
        {
          label: "Medya ve Galeri",
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              required: true,
              label: "Kapak Görseli",
            },
            {
              name: "gallery",
              type: "array",
              label: "Fotoğraf galerisi",
              admin: {
                components: {
                  RowLabel:
                    "/components/admin/AdminArrayRowLabel#AdminArrayRowLabel",
                },
              },
              fields: [
                {
                  name: "image",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                  label: "Görsel Seç",
                },
              ],
            },
          ],
        },
        {
          label: "Arama sonuçları",
          fields: [metaFields],
        },
      ],
    },
    // Yan Bar (Sidebar)
    {
      name: "category",
      type: "relationship",
      relationTo: "news-categories" as any,
      label: "Kategori",
      admin: { position: "sidebar" },
    },
    {
      name: "publishedDate",
      type: "date",
      required: true,
      label: "Yayın Tarihi",
      admin: { position: "sidebar" },
    },
    {
      name: "hideFromHomepage",
      type: "checkbox",
      label: "Ana sayfa akışında gizle",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    slugField("title"),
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
