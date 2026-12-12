import type { Field } from "payload";
import type { Product } from "@/payload-types";
import { validateGalleries } from "@/lib/catalog/option-galleries";
import { photoTypes } from "@/lib/catalog/product-media";
import { focusFields } from "./productMediaFields";

const enabled = (data: Partial<Product>) => Boolean(data?.useOptionGalleries);
const select = { Field: "/components/admin/GalleryChoice#GalleryChoice" };
const rowLabel = "/components/admin/GalleryChoice#GalleryRow";

export const optionGalleryFields: Field[] = [
  {
    name: "useOptionGalleries", type: "checkbox", defaultValue: false,
    label: "Seçilen özelliklere göre galeriyi değiştir",
    admin: {
      description: "Varyantlar ve Stok sekmesindeki bir veya iki özelliğe fotoğraf bağlayın. Kapatınca eşleştirmeler saklanır ve standart galeri kullanılır.",
    },
  },
  {
    type: "row",
    fields: [
      { name: "galleryAttribute", type: "text", label: "Birinci özellik",
        admin: { components: select, condition: enabled } },
      { name: "galleryAttribute2", type: "text", label: "İkinci özellik (isteğe bağlı)",
        admin: { components: select, condition: enabled } },
    ],
  },
  {
    name: "optionGalleries", type: "array", label: "Seçeneklere ait görseller",
    labels: { singular: "Eşleştirme", plural: "Eşleştirmeler" },
    admin: {
      condition: enabled, initCollapsed: true, components: { RowLabel: rowLabel },
      description: "Eşleşme varsa yalnızca bu satırdaki görseller gösterilir. Eşleşme yoksa önce ilgili varyantın kendi fotoğrafları, yoksa ürün galerisi kullanılır. Önceki satırın fotoğrafı alınmaz.",
    },
    validate: (value, { data }) => validateGalleries(value as Product["optionGalleries"], data as Product),
    fields: [
      {
        type: "row",
        fields: [
          { name: "primaryValue", type: "text", label: "Birinci değer", admin: { components: select } },
          { name: "secondaryValue", type: "text", label: "İkinci değer",
            admin: { components: select, condition: data => Boolean(data?.galleryAttribute2) } },
        ],
      },
      {
        name: "images", label: "Galeri fotoğrafları", type: "upload", hasMany: true, relationTo: "media",
        filterOptions: { mimeType: { in: photoTypes } },
        admin: { description: "İlk görsel seçeneğin ana fotoğrafıdır." },
      },
    ],
  },
  {
    name: "galleryNote", type: "textarea", label: "Galeri altı notu (isteğe bağlı)",
    localized: true, admin: { condition: enabled, rows: 2 },
  },
  {
    name: "galleryViews", type: "array", label: "Ortak kadrajlar (isteğe bağlı)", localized: true,
    labels: { singular: "Kadraj", plural: "Kadrajlar" },
    admin: {
      condition: enabled, initCollapsed: true, components: { RowLabel: rowLabel },
      description: "Her eşleşmenin ilk fotoğrafına uygulanır. Aynı açıyla çekilmiş seçeneklerde başlık veya taban gibi ayrıntıları 1’in üzerinde büyüterek galeriye ekleyin.",
    },
    fields: [
      { name: "label", type: "text", label: "Kadraj adı" },
      focusFields,
    ],
  },
];
