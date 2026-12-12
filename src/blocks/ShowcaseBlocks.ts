import type { Block, Field } from "payload";
import { photoTypes } from "@/lib/catalog/product-media";

const photo = (label: string, required = false): Field => ({
  name: "image",
  label,
  type: "upload",
  relationTo: "media",
  required,
  filterOptions: { mimeType: { in: photoTypes } },
});

const product = (name = "product", label = "Ürün", required = true): Field => ({
  name,
  label,
  type: "relationship",
  relationTo: "products",
  required,
  filterOptions: { _status: { equals: "published" } },
});

const intro = (required = true): Field[] => [
  { name: "eyebrow", label: "Üst başlık", type: "text" },
  { name: "title", label: "Başlık", type: "text", required },
  { name: "description", label: "Kısa açıklama", type: "textarea" },
];

function link(required = false): Field {
  return {
    type: "row",
    fields: [
      { name: "buttonText", type: "text", label: "Bağlantı metni", required },
      {
        name: "buttonLink", type: "text", label: "Site içi bağlantı", required,
        admin: { placeholder: "/products", description: "Dil öneki otomatik eklenir." },
        validate: (value: string | null | undefined) =>
          (!value && !required) || (value && /^\/(?!\/)[^\s\\]*$/.test(value)) ||
          "Adres / ile başlamalı. Örneğin /products",
      },
    ],
  };
}

export const SceneBlock: Block = {
  slug: "productScene",
  dbName: "scene",
  labels: { singular: "Etkileşimli ürün sahnesi", plural: "Etkileşimli ürün sahneleri" },
  fields: [
    ...intro(),
    photo("Sahne görseli (yatay 3:2 önerilir)", true),
    link(),
    {
      type: "row",
      fields: [
        product("filmProduct", "Filmi oynatılacak ürün (isteğe bağlı)", false),
        { name: "filmLabel", type: "text", label: "Film düğmesi metni" },
      ],
    },
    {
      name: "points", type: "array", label: "Ürün noktaları", maxRows: 10,
      labels: { singular: "Nokta", plural: "Noktalar" },
      admin: { description: "Konum, görselin sol üst köşesinden yüzde olarak ölçülür. Başlık ve görsel boşsa ürün kaydı kullanılır." },
      fields: [
        product(),
        { type: "row", fields: [
          { name: "x", label: "Soldan (%)", type: "number", min: 0, max: 100, defaultValue: 50, required: true },
          { name: "y", label: "Yukarıdan (%)", type: "number", min: 0, max: 100, defaultValue: 50, required: true },
        ] },
        { name: "title", label: "Kısa ürün adı", type: "text" },
        { name: "description", label: "Açıklama", type: "textarea" },
        { name: "feature", label: "Öne çıkan özellik", type: "text" },
        photo("Kartta kullanılacak özel görsel"),
      ],
    },
  ],
};

export const ProductStageBlock: Block = {
  slug: "productStage",
  dbName: "stage",
  labels: { singular: "Ürün tanıtımı ve film", plural: "Ürün tanıtımları" },
  fields: [
    {
      name: "display", label: "Sunum", type: "select", defaultValue: "cards", required: true,
      options: [
        { label: "Geniş ürün tanıtımı · koyu zemin", value: "spotlight" },
        { label: "Detay kartları", value: "cards" },
        { label: "Kompakt ürün sırası", value: "compact" },
      ],
    },
    ...intro(false),
    link(),
    {
      name: "items", type: "array", label: "Ürünler", minRows: 1, maxRows: 6, required: true,
      labels: { singular: "Ürün", plural: "Ürünler" },
      admin: { description: "Sıralamayı sürükleyerek değiştirin. Geniş görünümde her ürün kendi bandında yer alır." },
      fields: [
        product(),
        { name: "title", type: "text", label: "Kısa başlık (boşsa ürün adı)" },
        { name: "description", type: "textarea", label: "Tanıtım metni" },
        photo("Tanıtım görseli (boşsa ürün fotoğrafı)"),
        { name: "showFilm", type: "checkbox", defaultValue: true, label: "Ürün kaydındaki etkin filmi kullan" },
      ],
    },
  ],
};

export const GuideBlock: Block = {
  slug: "actionGuide",
  dbName: "guide",
  labels: { singular: "Adımlar ve bağlantılar", plural: "Adımlar ve bağlantılar" },
  fields: [
    ...intro(),
    { name: "steps", type: "array", label: "Adımlar", maxRows: 8, fields: [
      { name: "text", type: "text", label: "Adım", required: true },
    ] },
    link(),
    { name: "linksTitle", label: "Bağlantı başlığı", type: "text" },
    { name: "links", type: "array", label: "Diğer bağlantılar", maxRows: 8, fields: [link(true)] },
  ],
};
