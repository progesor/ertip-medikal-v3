import type { Media, Product } from "@/payload-types";
import type { CloseUpPhoto, ProductFilm } from "@/types/product-presentation";
import { studioDetails } from "./studio-details";

type Asset = Pick<Media, "id" | "url" | "mimeType" | "alt" | "caption"> | number | null;
type Variant = { isActive?: boolean | null; variantDetail?: Asset };
type Presentation = Pick<Product,
  "showProductFilm" | "promoFilm" | "promoFilmMobile" | "promoFilmPoster" |
  "localizedFilm" | "filmDuration" | "filmAnimation" | "filmCaption" | "showCloseUps" |
  "closeUpImage" | "showStudioDetails" | "studioDetails"
> & { mainImage?: Asset };

export const filmTypes = ["video/mp4", "video/webm"];
export const photoTypes = ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"];

function publicAsset(asset: Asset | undefined, types: string[], protectedIds?: ReadonlySet<string>) {
  if (!asset || typeof asset !== "object" || protectedIds?.has(String(asset.id)) || !types.includes(asset.mimeType ?? "")) return;
  const url = asset.url?.trim();
  if (!url || /[\\\s]/.test(url) || !/^(?:\/(?!\/)|https:\/\/[^/])/.test(url)) return;
  return { url, alt: asset.alt?.trim() || undefined, caption: asset.caption?.trim() || undefined };
}

export function publicPhoto(asset: Asset | undefined, protectedIds?: ReadonlySet<string>) {
  const photo = publicAsset(asset, photoTypes, protectedIds);
  return photo && { url: photo.url, alt: photo.alt };
}

// The same card cover is used by the catalog, related products and typeahead.
export function catalogCover(product: { catalogImage?: Asset; mainImage?: Asset }, restricted: ReadonlySet<string>) {
  return publicPhoto(product.catalogImage, restricted) ?? publicPhoto(product.mainImage, restricted);
}

export function publicGallery(gallery: Product["gallery"], restricted: ReadonlySet<string>) {
  return (gallery ?? []).flatMap(row => {
    const image = publicPhoto(row.image, restricted);
    return image ? [{ image }] : [];
  });
}

// Publish only explicitly enabled CMS assets. Never infer them from an SKU,
// a URL, a neighbouring variant or the host on which the page is served.
export function productMedia(product: Presentation, protectedIds?: ReadonlySet<string>) {
  // Resolve a film as a set. A translated film must never pick up another language's mobile cut or poster.
  const source = product.localizedFilm?.landscape ? product.localizedFilm : {
    landscape: product.promoFilm,
    portrait: product.promoFilmMobile,
    poster: product.promoFilmPoster,
    duration: product.filmDuration,
  };
  const video = product.showProductFilm && publicAsset(source.landscape, filmTypes, protectedIds);
  const seconds = source.duration ?? product.filmDuration;
  const film: ProductFilm | undefined = video ? {
    landscape: video.url,
    portrait: publicAsset(source.portrait, filmTypes, protectedIds)?.url,
    poster: publicPhoto(source.poster, protectedIds)?.url,
    caption: product.filmCaption?.trim() || video.caption,
    animation: product.filmAnimation === true,
    durationSeconds: seconds && Number.isFinite(seconds) && seconds >= 1 ? Math.round(seconds) : undefined,
  } : undefined;

  const photo = (asset: Asset | undefined) => publicPhoto(asset, protectedIds);
  const studioGallery = product.showStudioDetails
    ? studioDetails(product.studioDetails, photo(product.mainImage), photo)
    : [];

  function closeUp({ isActive, variantDetail }: Variant): CloseUpPhoto | undefined {
    if (!product.showCloseUps || isActive === false) return;
    const image = photo(variantDetail);
    return image && { src: image.url, alt: image.alt };
  }

  return { film, studioGallery, closeUp, generalCloseUp: closeUp({ variantDetail: product.closeUpImage }) };
}
