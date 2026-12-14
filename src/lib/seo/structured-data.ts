import { storefrontText } from "@/lib/i18n/storefrontText";
import { siteLocales, localeInfo, type SiteLocale } from "../i18n/config";
import type { BreadcrumbItem } from "../../types";
import { getHomePath } from "../i18n/routing";
import { siteName } from "./metadata";

export function serializeSchema(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function breadcrumbSchema(
  origin: string,
  locale: SiteLocale,
  items: BreadcrumbItem[],
) {
  const home = {
    label: storefrontText(locale, "Anasayfa", "Home"),
    href: getHomePath(locale),
  };
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [home, ...items].map(({ label, href }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: label,
      item: href ? new URL(href, origin).href : undefined,
    })),
  };
}

export function publisher(origin: string, locale: SiteLocale) {
  return {
    "@type": "Organization",
    "@id": new URL("/#organization", origin).href,
    name: siteName(locale),
  };
}

type Identity = {
  logo?: string;
  contact?: {
    phone?: string | null;
    email?: string | null;
    address?: string | null;
  };
  social?: { url?: string | null }[] | null;
};
export function homeSchema(
  origin: string,
  locale: SiteLocale,
  { logo, contact, social }: Identity,
) {
  const url = new URL("/", origin).href;
  const organization = publisher(url, locale);
  const profiles = social?.flatMap(({ url }) => {
    if (!url || !URL.canParse(url) || !/^https?:\/\//i.test(url)) return [];
    const link = new URL(url);
    return link.pathname !== "/" && !link.username && !link.password
      ? [link.href]
      : [];
  });
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...organization,
        url,
        alternateName: "Ertıp",
        logo: logo && new URL(logo, url).href,
        telephone: contact?.phone?.trim() || undefined,
        email: contact?.email?.trim() || undefined,
        address: contact?.address?.trim() || undefined,
        sameAs: profiles?.length ? profiles : undefined,
      },
      {
        "@type": "WebSite",
        "@id": new URL("/#website", url).href,
        url,
        name: "Ertıp",
        alternateName: ["Ertıp Medikal", "Ertıp Medical"],
        inLanguage: siteLocales.map(lang => localeInfo[lang].tag),
        publisher: { "@id": organization["@id"] },
      },
    ],
  };
}
