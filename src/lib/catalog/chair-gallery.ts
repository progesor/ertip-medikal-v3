import type { ChairModel } from "./chair-photos";
import type { SiteLocale } from "../i18n/config";
import type { ProductGalleryImage } from "@/types/product-gallery";

export const chairFinishes = new Map([
  ["Beyaz", "white"],
  ["Mavi", "blue"],
  ["Bordo", "burgundy"],
  ["Siyah", "black"],
  ["Koyu Gri", "dark-gray"],
  ["Turuncu", "orange"],
  ["Açık Yeşil", "light-green"],
  ["Açık Gri", "light-gray"],
  ["Mürdüm", "plum"],
  ["Vizon", "taupe"],
  ["Bej", "beige"],
]);

// Each model has a fixed studio framing. Zoom into the selected upholstery itself
// so stitching, hardware and colour stay consistent as the customer changes options.
const origins = {
  comfort: ["81% 5%", "58% 43%", "67% 94%"],
  elegance: ["83% 1%", "62% 51%", "75% 98%"],
  luxury: ["85% 9%", "59% 44%", "67% 94%"],
};

export function chairViews(model: ChairModel, photo: ProductGalleryImage, locale: SiteLocale) {
  const labels = locale === "en"
    ? ["Headrest", "Seat and armrests", "Base and lift"]
    : ["Başlık", "Oturum ve kolçaklar", "Taban ve kaldırma mekanizması"];
  return origins[model].map((origin, i) => ({
    url: photo.url,
    alt: [photo.alt, labels[i]].filter(Boolean).join(" · "),
    focus: { label: labels[i], origin, zoom: [2.5, 1.8, 1.8][i] },
  }));
}
