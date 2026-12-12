import type { Media, Product } from "@/payload-types";
import type { SiteLocale } from "@/lib/i18n/config";
import type { CatalogVariant, ProductFilm } from "@/types/product-presentation";
import { codeKey, codeMatches } from "./selection";
import samples from "./showroom-media.json";

type Asset = Pick<Media, "id" | "url" | "mimeType" | "alt" | "caption"> | number | null;
type Variant = CatalogVariant & { variantDetail?: Asset };
type Preview = {
  film?: ProductFilm;
  captions?: Record<SiteLocale, string>;
  details?: Record<string, string>;
};
const previews: Record<string, Preview> = samples;
export const filmTypes = ["video/mp4", "video/webm"];
export const photoTypes = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

function publicAsset(asset: Asset | undefined, types: string[], protectedIds?: ReadonlySet<string>) {
  if (!asset || typeof asset !== "object" || protectedIds?.has(String(asset.id)) || !types.includes(asset.mimeType ?? "")) return;
  const url = asset.url?.trim();
  if (!url || /[\\\s]/.test(url) || !/^(?:\/(?!\/)|https:\/\/[^/])/.test(url)) return;
  return { url, alt: asset.alt?.trim() || undefined, caption: asset.caption?.trim() || undefined };
}

// Resolve on the server. Never serialize the upload relationship or borrow a
// neighbouring SKU's close-up through the normal gallery inheritance setting.
export function productMedia(
  product: Pick<Product, "slug" | "promoFilm" | "promoFilmMobile" | "promoFilmPoster"> & {
    variants?: Variant[] | null;
  },
  preview: boolean,
  protectedIds?: ReadonlySet<string>,
  locale: SiteLocale = "tr",
) {
  const sample = preview && product.slug && Object.hasOwn(previews, product.slug) ? previews[product.slug] : undefined;
  const video = publicAsset(product.promoFilm, filmTypes, protectedIds);
  const previewFilm = !product.promoFilm && sample?.film
    ? { ...sample.film, caption: sample.captions?.[locale] }
    : undefined;
  const film: ProductFilm | undefined = video ? {
    landscape: video.url,
    portrait: publicAsset(product.promoFilmMobile, filmTypes, protectedIds)?.url,
    poster: publicAsset(product.promoFilmPoster, photoTypes, protectedIds)?.url,
    caption: video.caption,
  } : previewFilm;

  function closeUp(row: Variant): CatalogVariant["detailPhoto"] {
    if (row.isActive === false) return;
    if (row.variantDetail) {
      const image = publicAsset(row.variantDetail, photoTypes, protectedIds);
      return image && { src: image.url, alt: image.alt };
    }
    const key = codeKey(row.sku);
    const photos = sample?.details;
    if (photos && Object.hasOwn(photos, key) && codeMatches(product.variants ?? [], key).length === 1) {
      return { src: photos[key], wide: true };
    }
  }
  return { film, closeUp };
}
