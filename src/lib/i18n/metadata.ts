import type { SiteLocale } from "./config";
import type { Payload } from "payload";
import { getNewsPath, getPagePath, getProductsPath } from "./routing";

export function alternates(locale: SiteLocale, path: (locale: SiteLocale) => string) {
  return { canonical: path(locale), languages: { tr: path("tr"), en: path("en") } };
}

export async function recordAlternates(payload: Payload, collection: "news" | "pages" | "products", locale: SiteLocale, id: number, slug: string) {
  const other = locale === "tr" ? "en" : "tr";
  const path = { news: getNewsPath, pages: getPagePath, products: getProductsPath }[collection];
  const record = await payload.findByID({
    collection, id, locale: other, fallbackLocale: false, depth: 0,
    select: { slug: true, _status: true },
  }).catch(() => null);
  const canonical = path(locale, slug);
  if (!record?.slug || record._status !== "published") return { canonical };
  return { canonical, languages: { [locale]: canonical, [other]: path(other, record.slug) } };
}
