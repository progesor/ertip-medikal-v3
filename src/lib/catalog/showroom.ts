import type { SiteLocale } from "@/lib/i18n/config";
import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import catalog from "./showroom.json";

// A read-only preview of published photography from the 12 Dec backup.
// Do not replace the test database, users, submissions or documents.
export const showroomPreview = cache(async () =>
  (await headers()).get("host")?.split(":")[0] === "ertip.progesor.net"
);

export async function studioImages(slug: string, title: string) {
  if (!await showroomPreview() || !Object.hasOwn(catalog.products, slug)) return [];
  return catalog.products[slug as keyof typeof catalog.products].map(file =>
    ({ url: "/showroom/" + file, alt: title }));
}

export const featuredGroups = [
  { slug: "punches", tr: "Punchlar", en: "Punches",
    detail: { tr: "Düz, yıldız ve oluklu uçlar", en: "Smooth, serrated and slotted tips" } },
  { slug: "fue-micromotors", tr: "Mikromotorlar", en: "Micromotors",
    detail: { tr: "FUE cihazları ve aksesuarları", en: "FUE systems and accessories" } },
  { slug: "forceps", tr: "Pensetler", en: "Forceps",
    detail: { tr: "Greft alımı, ayırma ve ekim", en: "Extraction, sorting and implantation" } },
  { slug: "sapphire-blades-and-holders", tr: "Safir bıçaklar", en: "Sapphire blades",
    detail: { tr: "Kanal bıçakları ve tutucular", en: "Blades and holders" } },
  { slug: "dhi-choi-implanters", tr: "DHI kalemleri", en: "DHI implanters",
    detail: { tr: "İmplanter ve yedek iğneler", en: "Implanters and replacement needles" } },
  { slug: "medical-chairs-and-tables", tr: "Koltuk ve sehpalar", en: "Chairs and tables",
    detail: { tr: "Medikal koltuk, tabure ve sehpa", en: "Treatment chairs, stools and stands" } },
];

export function categoryPhoto(slug: string, title: string) {
  const file = Object.hasOwn(catalog.categories, slug) && catalog.categories[slug as keyof typeof catalog.categories];
  return file ? { url: "/showroom/" + file, alt: title } : null;
}
// Published contact details and category headings for the older staging CMS.
const publicContent = {
  tr: {
    contact: {
      phone: "+90 (507) 331 15 75",
      email: "info@ertip.com.tr",
      address: "Halide Edip Adıvar Mah. Akar Sok. No:38 Kat:3 Daire:8 Bomonti - Şişli / İstanbul"
    },
    office: {
      phone: "0 (507) 331 15 75",
      workingHours: "08:30 - 19:30",
      additionalPhones: []
    },
    categories: {
      eyebrow: "ÜRÜN VE ÇÖZÜMLERİMİZ",
      title: "Kliniğiniz için ürün ve ekipmanlar",
      subtitle: "El aletlerinden cihazlara ve klinik ekipmanlarına, ihtiyacınız olan ürün grubunu keşfedin."
    }
  },
  en: {
    contact: {
      phone: "+90 507 765 60 95",
      email: "info@ertipmedical.com",
      address: "Halide Edip Adıvar Mah., Akar Sok. No. 38, Floor 3, Apt. 8, Bomonti, Şişli, Istanbul"
    },
    office: {
      phone: "+90 507 765 60 95",
      workingHours: "08:30 – 19:30 (GMT+3)",
      additionalPhones: [
        {
          phone: "+90 552 520 86 10"
        }
      ]
    },
    categories: {
      eyebrow: "OUR PRODUCTS AND SOLUTIONS",
      title: "Products and equipment for your clinic",
      subtitle: "Explore instruments, devices and clinical equipment by category."
    }
  }
};

export async function previewContent(locale: SiteLocale) {
  return await showroomPreview() ? publicContent[locale] : null;
}
