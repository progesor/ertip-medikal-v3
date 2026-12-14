import type { Field, UploadField } from "payload";
import { filmTypes, photoTypes } from "@/lib/catalog/product-media";

function upload(
  name: string,
  label: string,
  admin: Pick<NonNullable<UploadField["admin"]>, "description" | "condition">,
  types = photoTypes,
): UploadField {
  return {
    name,
    label,
    type: "upload",
    relationTo: "media",
    admin,
    filterOptions: { mimeType: { in: types } },
  };
}

export const catalogImageField = upload(
  "catalogImage",
  "Katalog kartı görseli (isteğe bağlı)",
  {
    description:
      "Liste ve öneri kartları için 3:2 yatay görsel seçin. Ürün galerisini değiştirmez. Boşsa varsayılan görsel kullanılır.",
  },
);

export const variantDetailField = upload(
  "variantDetail",
  "Varyant yakın çekimi (isteğe bağlı)",
  {
    condition: (data) => Boolean(data?.showCloseUps),
    description:
      "Yalnızca bu seçeneğe ait yakın çekimdir. Diğer varyantlara aktarılmaz.",
  },
);

const filmVisible = (data: { showProductFilm?: boolean }) =>
  Boolean(data?.showProductFilm);
const enlarged = (_: unknown, row: { zoom?: number }) => Number(row?.zoom) > 1;

export const focusFields: Field = {
  type: "row",
  fields: [
    {
      name: "zoom",
      type: "number",
      min: 1,
      max: 5,
      defaultValue: 1,
      label: "Yakınlaştırma",
      admin: {
        step: 0.1,
        description: "1 tam görsel, 2 iki kat büyütme.",
      },
    },
    {
      name: "focusX",
      type: "number",
      min: 0,
      max: 100,
      defaultValue: 50,
      label: "Yatay odak (%)",
      admin: {
        condition: enlarged,
        description: "0 sol, 50 orta, 100 sağ.",
      },
    },
    {
      name: "focusY",
      type: "number",
      min: 0,
      max: 100,
      defaultValue: 50,
      label: "Dikey odak (%)",
      admin: {
        condition: enlarged,
        description: "0 üst, 50 orta, 100 alt.",
      },
    },
  ],
};

export const presentationFields: Field[] = [
  {
    name: "showProductFilm",
    type: "checkbox",
    defaultValue: false,
    label: "Ürün filmini göster",
    admin: {
      description:
        "Tüm dillerdeki filmleri açar veya gizler. Kapatınca dosyalar korunur.",
    },
  },
  {
    type: "row",
    fields: [
      upload(
        "promoFilm",
        "Ortak film (MP4 / WebM)",
        {
          condition: filmVisible,
          description:
            "Kendi filmi olmayan dillerde gösterilir. Her dil için ayrı film ekleyecekseniz boş bırakabilirsiniz.",
        },
        filmTypes,
      ),
      upload(
        "promoFilmMobile",
        "Ortak dikey film (isteğe bağlı)",
        {
          condition: filmVisible,
          description: "Boş bırakılırsa telefonda da ana film oynatılır.",
        },
        filmTypes,
      ),
      upload("promoFilmPoster", "Ortak film kapağı (isteğe bağlı)", {
        condition: filmVisible,
      }),
    ],
  },
  {
    name: "localizedFilm",
    type: "group",
    localized: true,
    label: "Bu dile özel film (isteğe bağlı)",
    admin: {
      condition: filmVisible,
      description:
        "Yönetim panelinde seçili dil için ayrı bir film ekleyin. Yatay filmi kaldırırsanız ortak film kullanılır.",
    },
    fields: [
      {
        type: "row",
        fields: [
          upload("landscape", "Yatay film", {
            description: "Bu dilde ortak filmin yerine oynatılır.",
          }, filmTypes),
          upload("portrait", "Dikey film", {
            description: "Boşsa telefonda da bu dilin yatay filmi oynatılır.",
          }, filmTypes),
          upload("poster", "Film kapağı", {
            description: "Bu dilin yatay filminden bir kare seçebilirsiniz.",
          }),
        ],
      },
      {
        name: "duration",
        type: "number",
        label: "Bu dildeki süre (saniye)",
        min: 1,
        admin: { step: 1, description: "Boşsa ortak süre kullanılır." },
      },
    ],
  },
  {
    name: "filmCaption",
    type: "textarea",
    localized: true,
    label: "Film açıklaması",
    admin: {
      condition: filmVisible,
      description:
        "Boşsa gösterilen videonun medya kütüphanesindeki açıklaması kullanılır.",
    },
  },
  {
    type: "row",
    fields: [
      {
        name: "filmDuration",
        type: "number",
        min: 1,
        label: "Ortak film süresi (saniye, isteğe bağlı)",
        admin: { condition: filmVisible, step: 1 },
      },
      {
        name: "filmAnimation",
        type: "checkbox",
        defaultValue: false,
        label: "3B animasyon etiketini göster",
        admin: { condition: filmVisible },
      },
    ],
  },
  {
    name: "showCloseUps",
    type: "checkbox",
    defaultValue: false,
    label: "Yakın çekimleri göster",
    admin: {
      description:
        "Genel bir yakın çekim seçin veya Varyantlar ve Stok sekmesinde her seçeneğe ayrı bir görsel ekleyin. Fotoğraf yoksa düğme gösterilmez.",
    },
  },
  upload("closeUpImage", "Genel yakın çekim", {
    condition: (data) => Boolean(data?.showCloseUps),
    description: "Tüm seçeneklerde ve varyantsız ürünlerde kullanılabilir.",
  }),
  {
    name: "showStudioDetails",
    type: "checkbox",
    defaultValue: false,
    label: "Stüdyo detaylarını göster",
    admin: {
      description:
        "Galeriye ayrı bir stüdyo görünümü ekler. Kapatınca aşağıdaki görseller ve odak ayarları saklanır.",
    },
  },
  {
    name: "studioDetails",
    type: "array",
    label: "Stüdyo detayları",
    labels: { singular: "Detay", plural: "Detaylar" },
    admin: {
      condition: (data) => Boolean(data?.showStudioDetails),
      description:
        "Bir detay fotoğrafı seçin veya ana görselden bir bölgeyi büyütün. Satırları sürükleyerek sıralayabilirsiniz.",
    },
    fields: [
      { name: "label", type: "text", localized: true, label: "Detay başlığı" },
      upload("image", "Detay fotoğrafı (boşsa ana görsel)", {}),
      focusFields,
    ],
  },
];
