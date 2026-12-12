import { parseLegacyAttributes } from "../sku-engine/legacyPunch";
import { getVariantSelection } from "../sku-engine/storefrontSelection";
import type { CatalogVariant } from "@/types/product-presentation";
import photos from "./stool-photos.json";

// The published rows in the 12 December backup have different IDs from staging.
// Both bases can share one SKU. Resolve the actual options, never the row order.
const sets: Record<string, Record<string, string[]>> = photos;

export function stoolPreview(slug: string, attributes: unknown) {
  if (!Object.hasOwn(sets, slug)) return null;
  const options = parseLegacyAttributes(attributes);
  const model = sets[slug];

  return (variant: CatalogVariant) => {
    const selection = getVariantSelection(options, variant);
    const upholstery = selection["Döşeme"];
    const base = selection["Yıldız Ayak Kaplaması"];
    if (!upholstery || !base || variant.isActive === false) return [];
    const files = model[upholstery + " / " + base] ?? [];
    return files.map(file => ({ image: { url: "/showroom/" + file } }));
  };
}
