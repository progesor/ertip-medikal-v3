import type { Product } from "@/payload-types";
import { publicPhoto } from "./product-media";

export function visibleDrawings(product: Pick<Product, "visualGuides">, restricted: ReadonlySet<string>) {
  return product.visualGuides?.filter(row =>
    row.enabled !== false && row.title?.trim() && publicPhoto(row.image, restricted)
  ) ?? [];
}

export function visibleAccessories(product: Pick<Product, "id" | "showAccessories" | "accessories">) {
  if (!product.showAccessories) return [];
  const seen = new Set([product.id]);
  return (product.accessories ?? []).filter((item): item is Product => {
    if (!item || typeof item !== "object" || item._status !== "published" ||
      !item.slug?.trim() || !item.title?.trim() || seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}
