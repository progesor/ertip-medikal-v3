import type { Media, Page, Product } from "@/payload-types";
import type { SiteLocale } from "@/lib/i18n/config";
import { getProductsPath, localizeInternalHref } from "@/lib/i18n/routing";
import { productMedia, publicPhoto } from "./product-media";

type Layout = NonNullable<Page["layout"]>[number];
export type Section<K extends Layout["blockType"]> = Extract<Layout, { blockType: K }>;

export function internalLink(value: string | null | undefined, locale: SiteLocale) {
  const path = value?.trim();
  return path && /^\/(?!\/)[^\s\\]*$/.test(path) ? localizeInternalHref(path, locale) : undefined;
}

type Picked = {
  product?: number | Product | null;
  image?: number | Media | null;
  title?: string | null;
  description?: string | null;
  showFilm?: boolean | null;
};

// Pages resolve relationships at depth two. Never pass an entire product to a client component.
export function pickedProduct(row: Picked, locale: SiteLocale, restricted: ReadonlySet<string>) {
  const item = row.product;
  if (!item || typeof item !== "object" || item._status !== "published" || !item.slug || !item.title) return;
  const source = [row.image, item.catalogImage, item.mainImage].find(media => publicPhoto(media, restricted));
  const image = typeof source === "object" && source ? source : undefined;
  return {
    title: row.title?.trim() || item.title,
    description: row.description?.trim(),
    href: getProductsPath(locale, item.slug),
    image: image?.url?.trim(),
    panoramic: Boolean(image?.width && image.height && image.width >= image.height * 2),
    film: row.showFilm ? productMedia(item, restricted).film : undefined,
  };
}
