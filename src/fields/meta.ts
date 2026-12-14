import { Field } from "payload";

export const metaFields: Field = {
  name: "meta",
  type: "group",
  label: "Arama Motoru (SEO) ve Sosyal Medya",
  admin: {
    description:
      "Bu içeriğin Google, WhatsApp, LinkedIn gibi platformlarda nasıl görüneceğini belirleyin.",
  },
  fields: [
    {
      name: "title",
      type: "text",
      label: "Arama sonucu başlığı",
      admin: {
        description:
          "Boş bırakılırsa içeriğin ana başlığı kullanılır. (Önerilen: 50-60 karakter)",
        placeholder: "Örn: İğnesiz Anestezi Cihazı | Ertıp Medikal",
      },
    },
    {
      name: "description",
      type: "textarea",
      label: "Arama sonucu açıklaması",
      admin: {
        description:
          "Arama sonuçlarında başlığın altında görünecek özet metin. (Önerilen: 150-160 karakter)",
      },
    },
    {
      name: "image",
      type: "upload",
      relationTo: "media",
      label: "Sosyal Medya Görseli (OpenGraph Image)",
      admin: {
        description:
          "Paylaşım kapağı için 1200 × 630 piksel önerilir. Boşsa ürün veya haber fotoğrafı kullanılır. Ana sayfanın kapağı diğer sayfalara da varsayılan olur. Bu alan ana sayfada boşsa ilk sahne veya kapak fotoğrafı kullanılır.",
      },
    },
    {
      name: "keywords",
      type: "text",
      label: "Anahtar Kelimeler",
      admin: {
        description:
          "Kelimelerin arasına virgül koyarak yazın. (Örn: medikal cihaz, saç ekimi, fue)",
      },
    },
  ],
};
