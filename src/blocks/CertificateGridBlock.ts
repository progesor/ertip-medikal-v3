import { Block } from "payload";

export const CertificateGridBlock: Block = {
  slug: "certificateGrid",
  labels: { singular: "Sertifika Galerisi", plural: "Sertifika Galerileri" },
  fields: [
    {
      name: "title",
      type: "text",
      label: "Blok Başlığı",
      defaultValue: "Kalite ve Başarı Sertifikalarımız",
    },
    {
      name: "certificates",
      type: "array",
      label: "Sertifikalar",
      admin: {
        components: {
          RowLabel: "/components/admin/AdminArrayRowLabel#AdminArrayRowLabel",
        },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: "name", type: "text", label: "Sertifika Adı", required: true, admin: { width: '50%' } },
            { name: "issuer", type: "text", label: "Düzenleyen Kurum", admin: { width: '50%' } },
          ]
        },
        {
          type: "row",
          fields: [
            {
              name: "documentGroup", enumName: "cert_group", type: "select", label: "Belge grubu",
              admin: { width: "50%", description: "Boşsa yalnızca tüm belgeler arasında listelenir." },
              options: [
                { label: "Ürün belgeleri", value: "products" },
                { label: "Kalite sistemleri", value: "quality" },
                { label: "Şirket ve marka", value: "company" },
                { label: "Distribütörlük", value: "distribution" },
              ],
            },
            {
              name: "documentLanguage", enumName: "cert_language", type: "select", label: "Belgenin yazıldığı dil",
              admin: { width: "50%", description: "Belgenin dili bilinmiyorsa boş bırakın." },
              options: [
                { label: "Türkçe", value: "tr" },
                { label: "İngilizce", value: "en" },
                { label: "Türkçe ve İngilizce", value: "both" },
                { label: "Diğer", value: "other" },
              ],
            },
          ],
        },
        {
          type: 'row',
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              required: true,
              label: "Kapak Görseli / Mühür (Kartta Görünecek)",
              admin: { width: '50%' }
            },
            {
              name: "document",
              type: "upload",
              relationTo: "media",
              label: "Orijinal Sertifika (PDF)",
              admin: { width: '50%' }
            },
          ]
        },
        {
          name: "description",
          type: "textarea",
          label: "Sertifika Açıklaması"
        },
      ],
    },
  ],
};
