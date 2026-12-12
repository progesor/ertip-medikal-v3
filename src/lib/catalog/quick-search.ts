import { catalogText, codeKey, codeMatches } from "./selection";
import type { CatalogVariant } from "@/types/product-presentation";

type SearchProduct = {
  title: string;
  slug?: string | null;
  sku?: string | null;
  variants?: CatalogVariant[] | null;
};

export function exactProductCode(product: SearchProduct, query: string) {
  return Boolean(codeKey(query)) && (codeKey(product.sku) === codeKey(query) || codeMatches(product.variants ?? [], query).length > 0);
}

// Customers often search by use or product family, even when the public title
// is just a model name. Keep accessories and washing chairs out of those groups.
function familyTerms(slug = "") {
  const transplant = "sac ekimi hair transplant";
  if (slug.includes("hair-transplant") && slug.endsWith("-chair")) {
    return transplant + " koltuk koltugu koltuklar chair";
  }
  if (slug.includes("fue-micromotor") && !slug.includes("handpiece") && !slug.includes("cable")) {
    return transplant + " mikromotor mikro motor micromotor micro motor";
  }
  if (slug.includes("fue-punch")) return transplant + " punchlar punches";
  if (slug.includes("implantation-forceps")) return transplant + " pensetler forceps";
  if (slug.endsWith("dhi-implanter-pen")) return transplant + " dhi kalemi implanter";
  if (slug.includes("sapphire-recipient-site-blade")) return transplant + " safir bicak sapphire blade";
  return "";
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
    else {
      const family = familyTerms(product.slug ?? "");
      if ((family && terms.every(term => title.includes(term) || family.includes(term))) ||
        codes.some(code => code.includes(key)) ||
        variants.some(v => v.title && catalogText(v.title).includes(phrase))) score = 1;
    }
    return score ? [{ product, score }] : [];
  });
  ranked.sort((a, b) => b.score - a.score);
  return ranked.filter(row => ranked[0].score !== 5 || row.score === 5).map(row => row.product);
}
