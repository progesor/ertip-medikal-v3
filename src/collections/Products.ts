import { categoryOrderEndpoints } from "@/lib/catalog/category-order-endpoint";
import { prepareCategoryList, finishCategoryList } from "@/lib/catalog/admin-category-order";
import { productVisualGuides } from "@/blocks/VisualGuideBlock";
import { optionGalleryFields } from "./optionGalleryFields";
import type { CollectionConfig, TextFieldSingleValidation } from "payload";
import { validatePalette } from "@/lib/catalog/finish-swatch";
import { catalogImageField, presentationFields, variantDetailField } from "./productMediaFields";
import { metaFields } from "@/fields/meta";
import { slugField } from "@/fields/slug";

const validateVariantSku: TextFieldSingleValidation = (value, { siblingData }) => {
  const row = siblingData as { combinationKey?: string };
  return Boolean(value?.trim() || row?.combinationKey?.trim()) ||
    "Varyant için bir SKU veya kombinasyon kimliği gereklidir.";
};

// Matematiksel Kombinasyon (Kartezyen Çarpım) Hesaplayıcı
function getCombinations(arrays: string[][]): string[][] {
  if (!arrays || arrays.length === 0) return [];
  // DÜZELTME: reduce metoduna başlangıç değeri olarak [[]] atandı.
  // Bu sayede metinler harf harf parçalanmayacak.
  return arrays.reduce<string[][]>(
    (a, b) => a.flatMap((x) => b.map((y) => [...x, y])),
    [[]],
  );
}

export const Products: CollectionConfig = {
  slug: "products",
  orderable: true,
  endpoints: categoryOrderEndpoints,
  defaultSort: "_order",
  labels: { singular: "Ürün", plural: "Ürünler" },
  admin: {
    hideAPIURL: true,
    useAsTitle: "title",
    group: "Ürün Yönetimi",
    components: {
      views: {
        productExport: {
          path: "/disa-aktar",
          exact: true,
          Component: "/components/admin/product-export/ProductExportCenter#ProductExportCenter",
          meta: { title: "Ürün bilgi bankası" },
        },
        contentReview: {
          path: "/icerik-kontrolu",
          exact: true,
          Component: "/components/admin/ProductContentReview#ProductContentReview",
          meta: { title: "İçerik kontrolü" },
        },
      },
      beforeListTable: ["/components/admin/ProductCategoryFilter#ProductCategoryFilter", "/components/admin/CollectionViewControls#CollectionViewControls"],
    },
    defaultColumns: [
      "title",
      "category",
      "isFeatured",
      "_status",
      "updatedAt",
    ],
    listSearchableFields: ["title", "sku", "shortDescription"],
    pagination: {
      defaultLimit: 20,
      limits: [10, 20, 50, 100, 250],
    },
  },
  versions: { drafts: true },
  // --- AKILLI SKU VE VARYANT MOTORU (HOOK) ---
  hooks: {
    beforeOperation: [async ({args, operation, req}) => {
      if (operation === "read" && "where" in args && !("id" in args)) await prepareCategoryList(args, req);
    }],
    afterOperation: [(event) => {
      if (event.operation === "find") finishCategoryList(event.args, event.result);
      return event.result;
    }],
    afterChange: [
      async ({ doc, req }) => {
        // Payload moves the draft when an editor has unpublished changes.
        // Apply just its rank to the published row in the same transaction.
        if (doc._status === "draft" && doc._order && req.pathname?.endsWith("/reorder")) {
          await req.payload.db.updateMany({
            collection: "products",
            where: { and: [{ id: { equals: doc.id } }, { _status: { equals: "published" } }] },
            data: { _order: doc._order },
            returning: false,
            req,
          });
        }
        return doc;
      },
    ],
    beforeChange: [
      ({ data }) => {
        if (
          data.triggerVariantGeneration &&
          data.attributes &&
          data.attributes.length > 0
        ) {
          // GÜVENLİK DÜZELTMESİ: Boş eklenen özellikleri filtrele
          const parsedAttributes = data.attributes
            .filter((attr: any) => attr && attr.name && attr.values)
            .map((attr: any) => ({
              name: attr.name,
              values: attr.values
                .split("-")
                .map((v: string) => v.trim())
                .filter(Boolean),
            }));

          if (parsedAttributes.length === 0) {
            data.triggerVariantGeneration = false;
            return data;
          }

          const arraysToCombine = parsedAttributes.map(
            (attr: any) => attr.values,
          );
          const combinations = getCombinations(arraysToCombine);
          const existingVariants = Array.isArray(data.variants)
            ? data.variants
            : [];

          const generatedVariants = combinations.map((combo) => {
            let dia = "";
            let len = "";
            const titleParts: string[] = [];

            combo.forEach((val, index) => {
              // index aşımı olmaması için ekstra güvenlik kontrolü
              if (parsedAttributes[index]) {
                const attrName = parsedAttributes[index].name;
                titleParts.push(`${val} mm ${attrName}`);
                if (attrName.toLowerCase().includes("çap")) dia = val;
                if (attrName.toLowerCase().includes("uzunluk")) len = val;
              }
            });

            // --- ERTIP PUNCH SKU MANTIĞI ---
            let skuCode = "";

            if (dia && len) {
              const cleanLen = len.replace(/\./g, "");
              const cleanDia = dia.replace(/\./g, "");

              if (len.includes(".")) {
                skuCode = `${parseInt(cleanDia, 10)}${cleanLen}`;
              } else {
                skuCode = `${cleanDia}${cleanLen}`;
              }
            } else {
              skuCode = combo.join("").replace(/\./g, "");
            }

            const finalPrefix = data.skuPrefix || "";
            const finalSuffix = data.skuSuffix
              ? ` ${data.skuSuffix.trim()}`
              : "";
            const generatedSku = `${finalPrefix}${skuCode}${finalSuffix}`;
            const existingVariant = existingVariants.find(
              (variant: any) => variant?.sku === generatedSku,
            );

            return {
              ...existingVariant,
              title: titleParts.join(" - "),
              sku: generatedSku,
              isActive: existingVariant?.isActive ?? true,
            };
          });

          data.variants = generatedVariants;
          data.triggerVariantGeneration = false;
        }
        return data;
      },
    ],
  },
  fields: [
    {
      name: "productOverview",
      type: "ui",
      admin: {
        components: {
          Field: "/components/admin/ProductEditOverview#ProductEditOverview",
        },
      },
    },

    {
      type: "tabs",
      admin: { className: "studio-product-tabs" },
      tabs: [
        {
          label: "Genel",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              label: "Ürün adı",
              admin: {
                components: {
                  Cell: "/components/admin/ProductListCells#ProductTitleCell",
                },
              },
            },
            {
              name: "shortDescription",
              type: "textarea",
              label: "Kısa açıklama",
              admin: { description: "Ürünü bir veya iki cümleyle tanıtın. En fazla 300 karakter." },
              maxLength: 300,
            },
            {
              name: "description",
              type: "code",
              label: "Detaylı açıklama",
              admin: {
                components: {
                  Field: "/components/admin/MarkdownEditor#MarkdownEditor",
                },
                language: "markdown",
                description:
                  "Buraya Markdown (## Başlık, | Tablo |) veya doğrudan HTML (<p><strong>...</strong></p>) yapıştırabilirsiniz.",
              },
            },
            // DİNAMİK TEMEL ÖZELLİKLER (YENİ EKLENDİ)
            {
              name: "specs",
              type: "array",
              labels: { singular: "Özellik", plural: "Özellikler" },
              label: "Teknik özellikler",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/admin/ArrayRowLabels#SpecRowLabel",
                },
              },
              fields: [
                {
                  name: "key",
                  type: "text",
                  label: "Özellik (Örn: Malzeme)",
                  required: true,
                  admin: { width: "50%" },
                },
                {
                  name: "value",
                  type: "text",
                  label: "Değer (Örn: Paslanmaz Çelik)",
                  required: true,
                  admin: { width: "50%" },
                },
              ],
            },
          ],
        },
        {
          label: "Görseller",
          fields: [
            {
              name: "mainImage",
              type: "upload",
              relationTo: "media",
              required: true,
              label: "Ana görsel",
              admin: { description: "Ürün sayfasında ilk görünen fotoğrafı seçin." },
            },
            catalogImageField,
            {
              name: "galleryLayout",
              type: "select",
              label: "Küçük görsellerin konumu",
              defaultValue: "auto",
              options: [
                { label: "Otomatik", value: "auto" },
                { label: "Sağda", value: "right" },
                { label: "Altta", value: "bottom" },
              ],
              admin: {
                components: { Field: "/components/admin/VisualSelector#VisualSelector" },
                isClearable: false,
                description:
                  "Otomatik düzende ana görsel dahil en az üç görsel varsa küçük görseller sağda, iki görsel varsa altta yer alır. Telefonda her zaman altta gösterilir.",
              },
            },
            {
              name: "gallery",
              type: "array",
              labels: { singular: "Görsel", plural: "Görseller" },
              label: "Ürün galerisi",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/admin/ArrayRowLabels#GalleryRowLabel",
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
            {
              type: "collapsible",
              label: "Seçeneklere özel görseller",
              admin: { initCollapsed: true },
              fields: optionGalleryFields,
            },
          ],
        },
        {
          label: "Seçenekler",
          description: "Tek seçenekli üründe yalnızca ürün kodunu girin. Farklı ölçü veya renkler için seçenek ekleyin.",
          fields: [
            {
              name: "sku",
              type: "text",
              label: "Ana ürün kodu",
              admin: { description: "Tek seçenekli ürünün katalog kodu." },
            },
            {
              type: "row",
              fields: [
                {
                  name: "skuPrefix",
                  type: "text",
                  label: "SKU Öneki (Örn: 110-)",
                  admin: { width: "50%" },
                },
                {
                  name: "skuSuffix",
                  type: "text",
                  label: "SKU Soneki (Örn: S-303)",
                  admin: { width: "50%" },
                },
              ],
            },
            {
              name: "attributes",
              type: "array",
              labels: { singular: "Özellik", plural: "Özellikler" },
              label: "Seçenekler (çap, uzunluk, renk vb.)",
              admin: {
                initCollapsed: true,
                description:
                  "Değerleri TİRE (-) ile ayırarak yazın. Örn: 0.6-0.65-0.7",
                components: {
                  RowLabel:
                    "/components/admin/ArrayRowLabels#AttributeRowLabel",
                },
              },
              fields: [
                {
                  name: "name",
                  type: "text",
                  label: "Özellik Adı (Örn: Çap)",
                  required: true,
                },
                {
                  name: "values",
                  type: "textarea",
                  label: "Değerler",
                  required: true,
                },
                {
                  name: "swatchMode",
                  label: "Seçeneklerin görünümü",
                  type: "select",
                  defaultValue: "auto",
                  options: [
                    { label: "Otomatik", value: "auto" },
                    { label: "Renkleri göster", value: "color" },
                    { label: "Sadece metin", value: "text" },
                  ],
                  admin: {
                    isClearable: false,
                    description: "Otomatik seçim Renk, Kapak rengi ve Döşeme gibi özelliklerde renkleri gösterir. Başka bir özellik için Renkleri göster seçeneğini kullanın.",
                  },
                },
                {
                  name: "swatchColors",
                  label: "Ürüne özel renkler",
                  type: "json",
                  validate: validatePalette,
                  admin: {
                    components: { Field: "/components/admin/PaletteField#PaletteField" },
                  },
                },
              ],
            },
            {
              name: "triggerVariantGeneration",
              type: "checkbox",
              label: "Seçeneklerden varyant ve ürün kodu oluştur",
              admin: {
                description:
                  "Bunu işaretleyip kaydettiğinizde, yukarıdaki özelliklerin tüm kombinasyonları hesaplanır, özel kurallara göre SKU kodları oluşturulur ve aşağıdaki listeye otomatik eklenir.",
              },
            },
            {
              name: "inheritVariantImagesFromPrevious",
              type: "checkbox",
              label: "Görseli olmayan seçenek üstteki görselleri kullansın",
              defaultValue: true,
              admin: {
                description:
                  "Açık olduğunda görsel eklenmeyen bir varyant, listede kendisinden önce bulunan en yakın görselli varyantın görsellerini kullanır. Yeni bir varyanta görsel eklemek yeni görsel grubunu başlatır.",
              },
            },
            {
              name: "hideMainImageWhenVariantSelected",
              type: "checkbox",
              label: "Varyant görseli varsa ana görseli gizle",
              defaultValue: true,
              admin: {
                description:
                  "Açık olduğunda seçili varyantın kendine ait veya miras aldığı görseller varsa ana ürün görseli galeriden çıkarılır. Ürünün ortak galeri görselleri gösterilmeye devam eder.",
              },
            },
            {
              name: "variants",
              type: "array",
              labels: { singular: "Varyant", plural: "Varyantlar" },
              label: "Ürün varyantları",
              admin: {
                initCollapsed: true,
                description:
                  "Bu liste otomatik dolar ancak sonrasında manuel müdahale edebilirsiniz. Görsel mirası açıksa, yalnızca her yeni renk/görsel grubunun ilk varyantına görsel eklemeniz yeterlidir.",
                components: {
                  Cell: "/components/admin/ProductListCells#VariantSummaryCell",
                  RowLabel: "/components/admin/ArrayRowLabels#VariantRowLabel",
                },
              },
              fields: [
                {
                  name: "title",
                  type: "text",
                  label: "Varyant Adı",
                  required: true,
                },
                {
                  name: "sku",
                  type: "text",
                  label: "Varyant SKU (Barkod)",
                  validate: validateVariantSku,
                },
                {
                  name: "price",
                  type: "text",
                  label: "Liste Fiyatı (Opsiyonel)",
                },
                variantDetailField,
                {
                  name: "variantImages",
                  type: "array",
                  labels: { singular: "Görsel", plural: "Görseller" },
                  label: "Varyanta Özel Görseller",
                  admin: {
                    description:
                      "Bu varyant seçildiğinde ürün galerisinde gösterilecek görseller. Boş bırakılırsa ürünün ana görselleri kullanılır.",
                  },
                  fields: [
                    {
                      name: "image",
                      type: "upload",
                      relationTo: "media",
                      required: true,
                      label: "Görsel",
                    },
                  ],
                },
                {
                  name: "isActive",
                  type: "checkbox",
                  label: "Aktif / Satışta",
                  defaultValue: true,
                },
              ],
            },
          ],
        },
        {
          label: "Sunum",
          description: "Ürün sayfasına video, yakın çekim, teknik çizim veya aksesuar ekleyin.",
          fields: [
            ...presentationFields,
            {
              name: "videoUrl",
              type: "text",
              label: "Tanıtım Videosu (YouTube Linki)",
            },
            productVisualGuides,
            {
              name: "showAccessories", type: "checkbox", defaultValue: false,
              label: "Ürün sayfasında aksesuarları göster",
            },
            {
              name: "accessoryTitle", type: "text", localized: true, label: "Bölüm başlığı",
              admin: { description: "Boş bırakılırsa diline göre “Uyumlu aksesuarlar” başlığı kullanılır." },
            },
            {
              name: "accessories", type: "relationship", relationTo: "products", hasMany: true,
              label: "Uyumlu ürünler",
              admin: { description: "Aksesuarları gösterilecek sırayla seçin. Yalnızca yayındaki ürünler görünür." },
              filterOptions: ({ id }) => ({
                _status: { equals: "published" },
                ...(id ? { id: { not_equals: id } } : {}),
              }),
            },
          ],
        },
        {
          label: "Belgeler ve ölçüler",
          fields: [
            {
              type: "collapsible",
              label: "Ölçüler ve ambalaj",
              admin: { initCollapsed: true },
              fields: [
                {
                  name: "logisticDisplayPosition",
                  type: "select",
                  label: "Lojistik Bilgi Yerleşimi",
                  defaultValue: "below",
                  options: [
                    { label: "Açıklamanın Altında (Geniş Tablo)", value: "below" },
                    {
                      label: "Yan panelde (özet kartlar)",
                      value: "sidebar",
                    },
                    { label: "Her İki Yerde de Göster", value: "both" },
                  ],
                  admin: {
                    description:
                      "Teknik ve lojistik verilerin ürün sayfasındaki konumunu belirler.",
                  },
                },
                {
                  type: "row",
                  fields: [
                    {
                      name: "width",
                      type: "text",
                      label: "Net Genişlik (mm)",
                      admin: { width: "25%" },
                    },
                    {
                      name: "height",
                      type: "text",
                      label: "Net Yükseklik (mm)",
                      admin: { width: "25%" },
                    },
                    {
                      name: "depth",
                      type: "text",
                      label: "Net Derinlik (mm)",
                      admin: { width: "25%" },
                    },
                    {
                      name: "weight",
                      type: "text",
                      label: "Net Ağırlık (gr)",
                      admin: { width: "25%" },
                    },
                  ],
                },
                {
                  name: "packaging",
                  type: "array",
                  labels: { singular: "Paket", plural: "Paketler" },
                  label: "Ambalaj ve Paketleme Seçenekleri",
                  admin: {
                    initCollapsed: true,
                    description:
                      "Ürünün farklı paketleme formlarını (Örn: Tekli Kutu, 50’li Ana Koli) buraya ekleyebilirsiniz.",
                    components: {
                      RowLabel:
                        "/components/admin/ArrayRowLabels#PackagingRowLabel",
                    },
                  },
                  fields: [
                    {
                      type: "row",
                      fields: [
                        {
                          name: "packageLabel",
                          type: "text",
                          label: "Paket Tipi (Örn: Master Carton)",
                          required: true,
                          admin: { width: "40%" },
                        },
                        {
                          name: "quantity",
                          type: "number",
                          label: "İçindeki Adet",
                          admin: { width: "20%" },
                        },
                        {
                          name: "grossWeight",
                          type: "text",
                          label: "Brüt Ağırlık (kg)",
                          admin: { width: "40%" },
                        },
                      ],
                    },
                    {
                      type: "row",
                      fields: [
                        {
                          name: "p_width",
                          type: "text",
                          label: "Ambalaj Genişlik (cm)",
                          admin: { width: "33%" },
                        },
                        {
                          name: "p_height",
                          type: "text",
                          label: "Ambalaj Yükseklik (cm)",
                          admin: { width: "33%" },
                        },
                        {
                          name: "p_depth",
                          type: "text",
                          label: "Ambalaj Derinlik (cm)",
                          admin: { width: "34%" },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              name: "publicDocs",
              type: "array",
              labels: { singular: "Belge", plural: "Belgeler" },
              label: "Herkese açık belgeler",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/admin/ArrayRowLabels#DocumentRowLabel",
                },
              },
              fields: [
                {
                  name: "label",
                  type: "text",
                  label: "Belge Adı",
                  required: true,
                },
                {
                  name: "file",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                },
              ],
            },
            {
              name: "protectedDocs",
              type: "array",
              labels: { singular: "Kılavuz", plural: "Kılavuzlar" },
              label: "Erişim kodu gerektiren belgeler",
              admin: {
                initCollapsed: true,
                components: {
                  RowLabel: "/components/admin/ArrayRowLabels#DocumentRowLabel",
                },
              },
              fields: [
                {
                  name: "label",
                  type: "text",
                  label: "Belge Adı",
                  required: true,
                },
                {
                  name: "file",
                  type: "upload",
                  relationTo: "media",
                  required: true,
                },
                {
                  name: "accessCodes",
                  type: "array",
                  labels: { singular: "Erişim kodu", plural: "Erişim kodları" },
                  label: "Yetkili Kodlar / Seri Numaraları",
                  admin: {
                    initCollapsed: true,
                    components: {
                      RowLabel:
                        "/components/admin/ArrayRowLabels#AccessCodeRowLabel",
                    },
                  },
                  fields: [
                    {
                      type: "row",
                      fields: [
                        {
                          name: "code",
                          type: "text",
                          label: "Kod",
                          required: true,
                          admin: { width: "70%" },
                        },
                        {
                          name: "isActive",
                          type: "checkbox",
                          label: "Aktif",
                          defaultValue: true,
                          admin: { width: "30%" },
                        },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: "Arama sonuçları",
          fields: [
            metaFields, // Merkezi SEO alanımız
          ],
        },
      ],
    },
    // --- YAN BAR (Sidebar) ALANLARI ---

    {
      name: "editorHeading",
      type: "ui",
      admin: {
        position: "sidebar",
        components: {
          Field: {
            path: "/components/admin/EditorHeading#EditorHeading",
            clientProps: { title: "Katalog ayarları" },
          },
        },
      },
    },
    {
      name: "category",
      type: "relationship",
      relationTo: "categories",
      hasMany: true,
      required: true,
      label: "Kategoriler",
      admin: { position: "sidebar" },
    },
    {
      name: "relatedProducts",
      type: "relationship",
      relationTo: "products",
      hasMany: true,
      label: "Benzer ürünler",
      admin: { position: "sidebar" },
    },
    {
      name: "isFeatured",
      type: "checkbox",
      label: "Ana sayfada göster",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
    {
      name: "isOriginalErtipProduct",
      type: "checkbox",
      label: "Orijinal Ertıp Ürünü",
      defaultValue: true,
      admin: {
        position: "sidebar",
        description:
          "Ürün sayfasında 'Orijinal Ertıp Ürünü' etiketinin gösterilip gösterilmeyeceğini belirler.",
      },
    },
    slugField("title"), // Akıllı URL üretici
  ],
};
