import { cache } from "react";
import { localeInfo, siteLocales, type SiteLocale } from "./config";
import type { Payload } from "payload";
import { getNewsPath, getPagePath, getProductsPath } from "./routing";

export function alternates(locale: SiteLocale, path: (locale: SiteLocale) => string) {
  return { canonical: path(locale), languages: Object.fromEntries(siteLocales.map(lang => [localeInfo[lang].tag, path(lang)])) };
}

type Collection = "news" | "pages" | "products";

// One localized projection per document, shared by the header and metadata.
export const publishedPaths = cache(async (payload: Payload, collection: Collection, id: number) => {
  const path = { news: getNewsPath, pages: getPagePath, products: getProductsPath }[collection];
  const record = await payload.findByID({
    collection, id, locale: "all", fallbackLocale: false, depth: 0,
    select: { slug: true, _status: true },
  });
  const paths: Partial<Record<SiteLocale, string>> = {};
  if (record?._status === "published" && record.slug && typeof record.slug === "object") {
    const slugs = record.slug as Partial<Record<SiteLocale, string>>;
    for (const lang of siteLocales) {
      const slug = slugs[lang]?.trim();
      if (slug) paths[lang] = path(lang, slug);
    }
  }
  return paths;
});

export async function recordAlternates(payload: Payload, collection: Collection, locale: SiteLocale, id: number, slug: string) {
  const path = { news: getNewsPath, pages: getPagePath, products: getProductsPath }[collection];
  const canonical = path(locale, slug);
  const paths = await publishedPaths(payload, collection, id);
  const languages = Object.fromEntries(siteLocales.filter(lang => paths[lang]).map(lang => [localeInfo[lang].tag, paths[lang]]));
  return { canonical, languages };
}

// Unresolved Payload media IDs and empty uploads should fall through to the next source.
export function shareImage(...sources: unknown[]): string {
  for (const media of sources) {
    if (media && typeof media === "object" && "url" in media && typeof media.url === "string" && media.url.trim()) {
      return media.url.trim();
    }
  }
  return "/showroom/clinic-1536.webp";
}
