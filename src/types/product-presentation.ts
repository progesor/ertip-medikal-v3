export type ProductFilm = {
  landscape: string;
  portrait?: string;
  poster?: string;
  caption?: string;
  animation?: boolean;
  durationSeconds?: number;
};

export type CatalogVariant = {
  detailPhoto?: { src: string; alt?: string; wide?: boolean };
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
  mainImage?: number | { url?: string | null; alt?: string | null } | null;
  attributes?: { name: string; values: string }[] | null;
  variants?: CatalogVariant[] | null;
};
