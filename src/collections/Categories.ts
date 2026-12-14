import type { CollectionConfig } from "payload";

export const Categories: CollectionConfig = {
  slug: "categories",
  defaultSort: ["displayOrder", "id"],
  labels: { singular: "Kategori", plural: "Kategoriler" },
  admin: {
    hideAPIURL: true,
    components: { beforeListTable: ["/components/admin/CollectionViewControls#CollectionViewControls"] },
    useAsTitle: "title",
    defaultColumns: ["title", "parent", "displayOrder"],
    group: "Ürün Yönetimi",
    description:
      "Katalog kategorilerini ve kategori sırasını yönetin.",
  },
  fields: [
    { name: "title", type: "text", required: true, label: "Kategori Adı" },
    {
      name: "displayOrder",
      type: "number",
      label: "Kategori sırası",
      defaultValue: 1000,
      required: true,
      min: 0,
      admin: {
        position: "sidebar",
        step: 1,
        description: "Aynı düzeyde küçük sayı önce görünür. Araya kategori eklemek için 10, 20, 30 gibi aralıklı sayılar kullanabilirsiniz.",
      },
    },
    {
      name: "slug",
      label: "Kategori adresi",
      type: "text",
      unique: true,
      required: true,
      admin: { position: "sidebar" },
    },
    {
      name: "parent",
      type: "relationship",
      relationTo: "categories",
      label: "Üst kategori",
      admin: { position: "sidebar" },
    },
    {
      name: "catalogHeading", type: "text", localized: true, label: "Katalog sayfa başlığı",
      admin: { description: "Boş bırakırsanız kategori adı kullanılır. Arama sonuçlarındaki başlık da bu alandan alınır." },
    },
    {
      name: "description",
      type: "textarea",
      label: "Kategori Kısa Açıklaması",
      admin: { description: "Katalog sayfasında ürünlerden önce gösterilir. Bir veya iki kısa cümle önerilir." },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "Kategori Görseli",
    },
    {
      name: "showCatalogImage",
      type: "checkbox",
      defaultValue: false,
      label: "Ürünler sayfasında kategori görselini göster",
      admin: {
        description: "Bu kategorinin başlığının yanında gösterir. Tüm dillerde geçerlidir. Menü ve vitrin görsellerini etkilemez.",
      },
    },
    {
      type: "collapsible", label: "Ürünler menüsünde gösterim",
      fields: [
        {
          name: "menuOrder", type: "number", min: 1, label: "Menü sırası",
          admin: { step: 1, description: "Görünmesi için 1 ve üzeri bir sıra girin. Gizlemek için boş bırakın. Tüm diller için ortaktır." },
        },
        { name: "menuLabel", type: "text", localized: true, label: "Kısa menü adı (isteğe bağlı)" },
        { name: "menuCaption", type: "text", localized: true, label: "Menü açıklaması (isteğe bağlı)" },
      ],
    },
    {
      name: "productSortMode",
      type: "select",
      label: "Kategori Ürün Sıralaması",
      defaultValue: "inherit",
      options: [
        { label: "Genel Katalog Ayarını Kullan", value: "inherit" },
        { label: "Son Eklenen Önce", value: "newest" },
        { label: "İlk Eklenen Önce", value: "oldest" },
        { label: "Manuel Sıralama", value: "manual" },
      ],
      admin: { hidden: true },
    },
    {
      name: "manualProductOrder",
      type: "relationship",
      relationTo: "products",
      hasMany: true,
      label: "Kategoriye Özel Manuel Ürün Sırası",
      admin: { hidden: true },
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
