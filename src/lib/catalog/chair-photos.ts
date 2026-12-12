import type { CatalogVariant } from "@/types/product-presentation";
import { parseLegacyAttributes } from "../sku-engine/legacyPunch";
import { getVariantSelection } from "../sku-engine/storefrontSelection";

import { chairFinishes } from "./chair-gallery";

const models = {
  "comfort-vip-hair-transplant-and-aesthetic-treatment-chair": "comfort",
  "elegance-hair-transplant-and-aesthetic-treatment-chair": "elegance",
  "luxury-hair-transplant-and-aesthetic-treatment-chair": "luxury",
} as const;

export type ChairModel = (typeof models)[keyof typeof models];

// The image describes the upholstery, not every combination of motor and accessories.
// Use the stored option identity so different SKUs for the same colour share one file.
export function chairPreview(slug: string, attributes: unknown) {
  if (!Object.hasOwn(models, slug)) return null;
  const model = models[slug as keyof typeof models];
  const options = parseLegacyAttributes(attributes);
  if (!options.some(attribute => attribute.name === "Döşeme")) return null;

  function photos(variant: CatalogVariant) {
    if (variant.isActive === false) return [];
    const colour = getVariantSelection(options, variant)["Döşeme"];
    const finish = chairFinishes.get(colour);
    if (!finish) return [];
    const { tone } = finish;
    return [{ image: { url: `/showroom/chairs/${model}-${tone}.webp` } }];
  }
  return { model, photos };
}
