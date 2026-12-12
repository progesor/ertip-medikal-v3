import type { Product } from "@/payload-types";

export type ProductFilm = {
  landscape: string;
  portrait?: string;
  poster?: string;
  caption?: string;
  animation?: boolean;
  durationSeconds?: number;
};

export type CloseUpPhoto = { src: string; alt?: string };

export type CatalogVariant = {
  detailPhoto?: CloseUpPhoto;
  id?: string | null;
  title?: string | null;
  sku?: string | null;
  isActive?: boolean | null;
  combinationKey?: string | null;
};

export type ProductCardData = {
  id: string | number;
  title: string;
  slug: string;
  shortDescription?: string | null;
  sku?: string | null;
  useOptionGalleries?: Product["useOptionGalleries"];
  catalogImage?: Product["catalogImage"];
  mainImage?: number | { url?: string | null; alt?: string | null } | null;
  attributes?: { name: string; values: string }[] | null;
  variants?: CatalogVariant[] | null;
};
