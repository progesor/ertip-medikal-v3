import "server-only";
import type { Payload } from "payload";
import { siteLocales, type SiteLocale } from "./config";
import { publishedPaths } from "./metadata";
import { getHomePath, parseLocalizedPublicPath, toLocalizedPublicPath } from "./routing";

export type AlternatePaths = Partial<Record<SiteLocale, string>>;

export async function resolveAlternateLocaleHref({
  payload, currentLocale, publicPathname,
}: {
  payload: Payload;
  currentLocale: SiteLocale;
  publicPathname: string;
}): Promise<AlternatePaths> {
  const route = parseLocalizedPublicPath(publicPathname);
  if (!route) return Object.fromEntries(siteLocales.map(lang => [lang, getHomePath(lang)]));
  const collection = route.kind === "news-item" ? "news" :
    route.kind === "product" ? "products" :
    route.kind === "page" || route.kind === "home" ? "pages" : null;
  if (!collection) {
    return Object.fromEntries(siteLocales.map(lang => [lang, toLocalizedPublicPath(lang, route.internalPath)]));
  }
  const slug = route.slug || "home";
  const { docs } = await payload.find({
    collection, locale: currentLocale, fallbackLocale: false, depth: 0, limit: 1, pagination: false,
    select: { slug: true },
    where: {
      _status: { equals: "published" },
      ...(collection === "news" && /^\d+$/.test(slug)
        ? { or: [{ slug: { equals: slug } }, { id: { equals: Number(slug) } }] }
        : { slug: { equals: slug } }),
    },
  });
  return docs[0] ? publishedPaths(payload, collection, docs[0].id) : {};
}
