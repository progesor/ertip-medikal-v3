import type { Product } from "@/payload-types";
import type { CatalogVariant } from "@/types/product-presentation";
import type { ProductGalleryImage } from "@/types/product-gallery";
import { parseLegacyAttributes } from "../sku-engine/legacyPunch";
import { getVariantSelection } from "../sku-engine/storefrontSelection";
import { resolveVariant } from "./selection";
import { publicGallery, publicPhoto } from "./product-media";
import { studioDetails } from "./studio-details";

type Config = Pick<Product, "useOptionGalleries" | "galleryAttribute" | "galleryAttribute2" |
  "optionGalleries" | "galleryViews" | "galleryNote" | "attributes">;
type Row = NonNullable<Config["optionGalleries"]>[number];

const key = (first: string, second?: string | null) => JSON.stringify([first, second || ""]);

export function validateGalleries(rows: Row[] | null | undefined, config: Partial<Config>) {
  if (!config.useOptionGalleries) return true;
  const attributes = parseLegacyAttributes(config.attributes);
  const first = attributes.find(a => a.name === config.galleryAttribute);
  const second = attributes.find(a => a.name === config.galleryAttribute2);
  if (!first || (config.galleryAttribute2 && !second))
    return "Varyantlar ve Stok sekmesindeki özelliklerden seçim yapın.";
  if (first === second) return "İkinci özellik birinciden farklı olmalı.";
  if (!rows?.length) return "En az bir görsel eşleştirmesi ekleyin veya eşleştirmeyi kapatın.";
  const seen = new Set<string>();
  for (const [index, row] of rows.entries()) {
    if (!row.primaryValue || !first.values.includes(row.primaryValue) ||
        (second && (!row.secondaryValue || !second.values.includes(row.secondaryValue))))
      return `${index + 1}. satırdaki değerleri ürünün mevcut seçeneklerinden seçin.`;
    const id = key(row.primaryValue, second && row.secondaryValue);
    if (seen.has(id)) return `${index + 1}. satırda aynı seçenek tekrarlandı. Görselleri tek satırda birleştirin.`;
    seen.add(id);
    if (!row.images?.length) return `${index + 1}. satıra en az bir fotoğraf ekleyin.`;
  }
  return true;
}

export type GalleryMatch = {
  values: string[];
  images: ProductGalleryImage[];
  note?: string;
};

// Build once per product. Several different SKUs may use the same group of photos,
// or share a code while requiring different photos. Only option values identify a group.
export function optionGalleryIndex(product: Config, protectedIds: ReadonlySet<string>) {
  const { galleryAttribute: first, galleryAttribute2: second } = product;
  if (!product.useOptionGalleries || !first || first === second) return;
  const attributes = parseLegacyAttributes(product.attributes);
  const groups = new Map<string, GalleryMatch>();
  for (const row of product.optionGalleries ?? []) {
    if (!row.primaryValue || (second && !row.secondaryValue)) continue;
    const images = new Map<string, ProductGalleryImage>();
    for (const asset of row.images ?? []) {
      const photo = publicPhoto(asset, protectedIds);
      if (photo) images.set(photo.url, photo);
    }
    const photos = Array.from(images.values());
    if (!photos.length) continue;
    const views = studioDetails(product.galleryViews, photos[0], () => undefined);
    groups.set(key(row.primaryValue, second && row.secondaryValue), {
      values: second && row.secondaryValue ? [row.primaryValue, row.secondaryValue] : [row.primaryValue],
      images: [...photos, ...views],
      note: product.galleryNote?.trim() || undefined,
    });
  }

  return (variant: CatalogVariant): GalleryMatch | undefined => {
    if (variant.isActive === false) return;
    const selection = getVariantSelection(attributes, variant);
    if (!selection[first] || (second && !selection[second])) return;
    return groups.get(key(selection[first], second && selection[second]));
  };
}

// Recheck the current published SKU before using a match from the short-lived search index.
export function variantCover(
  product: Config & Pick<Product, "variants">,
  matched: CatalogVariant,
  restricted: ReadonlySet<string>,
) {
  if (!matched.sku || matched.isActive === false) return;
  const row = resolveVariant(product.variants ?? [], matched.sku, matched.id ?? "");
  if (!row) return;
  return optionGalleryIndex(product, restricted)?.(row)?.images[0]
    ?? publicGallery(row.variantImages, restricted)[0]?.image;
}
