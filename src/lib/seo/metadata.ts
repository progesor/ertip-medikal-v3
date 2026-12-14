import type { Metadata, MetadataRoute } from "next";
import type { SiteLocale } from "../i18n/config";

export function siteName(locale: SiteLocale) {
  return locale === "en" ? "Ertıp Medical" : "Ertıp Medikal";
}

export function crawlerRules(origin: string): MetadataRoute.Robots {
  const site = new URL(origin);
  const production = ["ertip.com", "www.ertip.com"].includes(site.hostname);
  // Keep public image delivery and the noindex directives on preview pages crawlable.
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/site-backups/"],
    },
    ...(production ? { sitemap: new URL("/sitemap.xml", site).href } : {}),
  };
}

export function searchTitle(title: string, locale: SiteLocale) {
  const text = title.trim();
  const branded = `${text} | ${siteName(locale)}`;
  return /(?:^|\s)ert[ıi]p\b/iu.test(text) || branded.length > 70
    ? text
    : branded;
}

export function editorialTitle(title: string, slug?: string | null) {
  const year = slug?.match(/-((?:19|20)\d{2})$/)?.[1];
  return year && !title.includes(year) ? `${title} ${year}` : title;
}

type Options = {
  locale: SiteLocale;
  title: string;
  description: string;
  image: string;
  alternates: NonNullable<Metadata["alternates"]>;
  keywords?: string | null;
  article?: { publishedTime: string; modifiedTime: string };
};

export function publicMetadata({
  locale,
  title,
  description,
  image,
  alternates,
  keywords,
  article,
}: Options): Metadata {
  const label = searchTitle(title, locale);
  return {
    title: { absolute: label },
    description: description.trim(),
    keywords: keywords?.trim() || undefined,
    alternates,
    openGraph: {
      ...(article ? { type: "article", ...article } : { type: "website" }),
      siteName: siteName(locale),
      locale: locale === "en" ? "en_US" : "tr_TR",
      url:
        typeof alternates.canonical === "string"
          ? alternates.canonical
          : undefined,
      title: label,
      description: description.trim(),
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: label,
      description: description.trim(),
      images: [image],
    },
  };
}
