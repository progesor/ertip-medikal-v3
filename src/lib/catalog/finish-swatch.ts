import { chairFinishes } from "./chair-gallery";

// Median RGB from each T-back stool seat, outside the highlights and edge shadows.
const seats = new Map([
  ["Beyaz", "#edebeb"],
  ["Bej", "#e3dfcf"],
  ["Sütlü Kahve", "#b59e8e"],
  ["Kahverengi", "#79523a"],
  ["Açık Gri", "#c7c8cc"],
  ["Gri", "#9b9a9f"],
  ["Koyu Gri", "#505054"],
  ["Siyah", "#363737"],
  ["Açık Yeşil", "#c8de95"],
  ["Mavi", "#a7dceb"],
  ["Turuncu", "#fa9923"],
  ["Kırmızı", "#f51b1f"],
  ["Bordo", "#6c2a3a"],
  ["Mürdüm", "#a94773"],
]);

export function finishSwatch(chair: boolean, slug: string, value: string) {
  if (chair) return chairFinishes.get(value)?.swatch;
  if (slug.includes("medical-operator-stool")) return seats.get(value);
}
