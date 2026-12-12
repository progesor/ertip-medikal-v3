import { catalogText, codeKey, codeMatches } from "./selection";
import type { CatalogVariant } from "@/types/product-presentation";

type SearchProduct = {
  title: string;
  sku?: string | null;
  variants?: CatalogVariant[] | null;
};

export function exactProductCode(product: SearchProduct, query: string) {
  return Boolean(codeKey(query)) && (codeKey(product.sku) === codeKey(query) || codeMatches(product.variants ?? [], query).length > 0);
}

// Apply the same name folding and exact-code priority in the menu and catalog.
export function searchProducts<T extends SearchProduct>(products: T[], query: string) {
  const key = codeKey(query);
  if (!key) return [];
  const phrase = catalogText(key);
  const terms = phrase.split(" ");
  const ranked = products.flatMap(product => {
    const variants = product.variants?.filter(v => v.isActive !== false) ?? [];
    const codes = [codeKey(product.sku), ...variants.map(row => codeKey(row.sku))];
    const title = catalogText(product.title || "");
    let score = 0;
    if (codes.includes(key)) score = 5;
    else if (codes.some(code => code.startsWith(key))) score = 4;
    else if (title.startsWith(phrase)) score = 3;
    else if (terms.every(term => title.includes(term))) score = 2;
    else if (codes.some(code => code.includes(key)) ||
      variants.some(v => v.title && catalogText(v.title).includes(phrase))) score = 1;
    return score ? [{ product, score }] : [];
  });
  ranked.sort((a, b) => b.score - a.score);
  return ranked.filter(row => ranked[0].score !== 5 || row.score === 5).map(row => row.product);
}
