import { getPayload } from "payload";
import configPromise from "@payload-config";
import type { SiteLocale } from "@/lib/i18n/config";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import type { CatalogVariant } from "@/types/product-presentation";
import { optionGalleryIndex } from "./option-galleries";

// Keep the shared search index light. Resolve the photo only for an exact,
// unambiguous match, using the same selection as the product detail page.
export async function optionPreview(
  product: { id: number | string; useOptionGalleries?: boolean | null },
  matched: CatalogVariant | undefined,
  locale: SiteLocale,
) {
  if (!matched || !product.useOptionGalleries) return;
  const payload = await getPayload({ config: configPromise });
  const [data, { ids }] = await Promise.all([
    payload.findByID({
      collection: "products", id: product.id, depth: 1, locale, draft: false, fallbackLocale: false,
      disableErrors: true,
      select: {
        _status: true, attributes: true, useOptionGalleries: true,
        galleryAttribute: true, galleryAttribute2: true,
        // Payload's SQL adapter needs the nested hasMany upload explicitly selected.
        optionGalleries: { primaryValue: true, secondaryValue: true, images: true },
      },
    }),
    getProtectedMediaSnapshot(payload),
  ]);
  if (data?._status === "published") return optionGalleryIndex(data, ids)?.(matched)?.images[0];
}
