import type { ChairModel } from "./chair-photos";
import type { SiteLocale } from "../i18n/config";
import type { ProductGalleryImage } from "@/types/product-gallery";

// Representative upholstery samples from the studio backrests, independent of the UI theme.
export const chairFinishes = new Map([
  ["Beyaz", { tone: "white", swatch: "#eceaeb" }],
  ["Mavi", { tone: "blue", swatch: "#99d7e7" }],
  ["Bordo", { tone: "burgundy", swatch: "#6c2537" }],
  ["Siyah", { tone: "black", swatch: "#323233" }],
  ["Koyu Gri", { tone: "dark-gray", swatch: "#535257" }],
  ["Turuncu", { tone: "orange", swatch: "#f69115" }],
  ["Açık Yeşil", { tone: "light-green", swatch: "#c3df89" }],
  ["Açık Gri", { tone: "light-gray", swatch: "#bfc1c5" }],
  ["Mürdüm", { tone: "plum", swatch: "#9c3565" }],
  ["Vizon", { tone: "taupe", swatch: "#937f74" }],
  ["Bej", { tone: "beige", swatch: "#dfdaca" }],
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
