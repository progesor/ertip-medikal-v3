import type { ProductGalleryImage } from "@/types/product-gallery";
import type { SiteLocale } from "../i18n/config";

const labels = {
  controls: { tr: "Kumanda paneli", en: "Controls" },
  handpiece: { tr: "El parçası", en: "Handpiece" },
  ports: { tr: "Bağlantılar", en: "Connections" },
  sapphire: { tr: "Safir uç", en: "Sapphire tip" },
  handle: { tr: "Sap", en: "Handle" },
  body: { tr: "Gövde", en: "Body" },
  tip: { tr: "Uç detayı", en: "Tip detail" },
  grip: { tr: "Tutma yüzeyi", en: "Grip" },
  rings: { tr: "Parmak halkaları", en: "Finger rings" },
  light: { tr: "Aydınlatma", en: "Light" },
  lens: { tr: "Mercek", en: "Lens" },
  mount: { tr: "Bağlantı parçası", en: "Mount" },
};

// Focal points belong to a specific studio frame. Never reuse them on replacement CMS media.
type Detail = [part: keyof typeof labels, origin: string, zoom: number];
const views: Record<string, Detail[]> = {
  "/showroom/ertip-studio-motor-6-main-v1.webp": [["controls", "5% 78%", 1.49], ["handpiece", "73% 76%", 1.73]],
  "/showroom/ertip-studio-motor-7-main-v1.webp": [["controls", "0% 59%", 2], ["ports", "48% 76%", 1.87]],
  "/showroom/ertip-studio-motor-8-main-v1.webp": [["controls", "0% 56%", 1.45], ["handpiece", "82% 54%", 1.85]],
  "/showroom/ertip-studio-instrument-123-main-v2.webp": [["sapphire", "86% 89%", 2.15], ["handle", "47% 34%", 1.65]],
  "/showroom/ertip-studio-motor-13-main-v1.webp": [["tip", "0% 95%", 2.2], ["grip", "47% 58%", 2]],
  "/showroom/ertip-studio-motor-14-main-v1.webp": [["tip", "0% 94%", 2], ["grip", "61% 39%", 2.1]],
  "/showroom/ertip-studio-motor-15-main-v1.webp": [["tip", "1% 81%", 2.2], ["grip", "28% 55%", 2.1]],
  "/showroom/ertip-studio-motor-17-main-v1.webp": [["tip", "0% 85%", 2.1], ["grip", "27% 62%", 2.2]],
  "/showroom/ertip-studio-motor-16-main-v1.webp": [["tip", "0% 87%", 2.15], ["body", "44% 51%", 2]],
  "/showroom/ertip-studio-optics-30-main-v1.webp": [["light", "28% 14%", 2], ["lens", "19% 92%", 1.75]],
  "/showroom/ertip-studio-optics-32-main-v1.webp": [["light", "17% 65%", 2.45], ["lens", "16% 100%", 2.32]],
  "/showroom/ertip-studio-optics-33-main-v2.webp": [["lens", "9% 100%", 1.57], ["mount", "30% 44%", 2]],
  "/showroom/ertip-studio-instrument-23-main-v2.webp": [["tip", "100% 81%", 2.12], ["grip", "29% 41%", 2.15]],
  "/showroom/ertip-studio-instrument-24-main-v1.webp": [["tip", "0% 50%", 2.1]],
  "/showroom/ertip-studio-instrument-26-main-v1.webp": [["tip", "0% 77%", 2.1], ["rings", "100% 69%", 1.17]],
  "/showroom/ertip-studio-instrument-27-main-v1.webp": [["tip", "1% 52%", 2.2], ["rings", "100% 50%", 1.32]],
  "/showroom/ertip-studio-optics-40-main-v1.webp": [["lens", "0% 44%", 1.87], ["grip", "51% 46%", 1.76]],
};

export function studioDetails(photo: ProductGalleryImage, locale: SiteLocale): ProductGalleryImage[] {
  if (!Object.hasOwn(views, photo.url) || photo.focus) return [];
  return views[photo.url].map(([part, origin, zoom]) => {
    const label = labels[part][locale];
    return {
      url: photo.url,
      alt: [photo.alt, label].filter(Boolean).join(" · "),
      focus: { label, origin, zoom },
    };
  });
}
