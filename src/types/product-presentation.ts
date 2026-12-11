export type ProductCardData = {
  id: string | number;
  title: string;
  slug: string;
  shortDescription?: string | null;
  sku?: string | null;
  mainImage?: number | { url?: string | null; alt?: string | null } | null;
  variants?: { isActive?: boolean | null }[] | null;
};
