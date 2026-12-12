import type { Block, Field } from "payload";
import { photoTypes } from "@/lib/catalog/product-media";

const fields = (): Field[] => [
  { name: "enabled", type: "checkbox", defaultValue: true, label: "Bu bölümü göster" },
  { name: "title", type: "text", required: true, label: "Başlık" },
  { name: "description", type: "textarea", label: "Açıklama (isteğe bağlı)" },
  {
    type: "row",
    fields: [
      {
        name: "image", type: "upload", relationTo: "media", label: "Ana görsel", required: true,
        filterOptions: { mimeType: { in: photoTypes } },
      },
      {
        name: "mobileImage", type: "upload", relationTo: "media", label: "Telefon görseli (isteğe bağlı)",
        filterOptions: { mimeType: { in: photoTypes } },
        admin: { description: "Boş bırakılırsa telefonda da ana görsel kullanılır." },
      },
    ],
  },
];

export const VisualGuideBlock: Block = {
  slug: "visualGuide",
  labels: { singular: "Teknik çizim", plural: "Teknik çizimler" },
  fields: fields(),
};

export const productVisualGuides: Field = {
  name: "visualGuides", type: "array", localized: true,
  label: "Teknik çizimler",
  labels: { singular: "Teknik çizim", plural: "Teknik çizimler" },
  admin: {
    initCollapsed: true,
    description: "Ürün bilgilerinin altında gösterilecek ölçü şemasını veya detay çizimini görsel olarak yükleyin (JPG, PNG, WebP). Her dil için ayrı düzenleyin. Yalnızca paylaşılabilir görseller kullanın.",
    components: { RowLabel: "/components/admin/GalleryChoice#GalleryRow" },
  },
  fields: fields(),
};
