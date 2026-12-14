export const siteLocales = ["tr", "en", "pt-br", "es"] as const;

export type SiteLocale = (typeof siteLocales)[number];

// Payload keeps Turkish as its schema/default locale so the first localization
// migration can preserve the existing Turkish-only production content safely.
// The public website still prefers English at the routing layer.
export const payloadDefaultLocale: SiteLocale = "tr";
export const publicDefaultLocale: SiteLocale = "en";

export const localeCookieName = "ertip-locale";
export const localeRequestHeader = "x-ertip-locale";
export const publicPathRequestHeader = "x-ertip-public-path";

export const localeInfo = {
  tr: { label: "Türkçe", code: "TR", tag: "tr", og: "tr_TR", change: "Dil seçin" },
  en: { label: "English", code: "EN", tag: "en", og: "en_US", change: "Choose language" },
  "pt-br": { label: "Português (Brasil)", code: "PT", tag: "pt-BR", og: "pt_BR", change: "Escolher idioma" },
  es: { label: "Español", code: "ES", tag: "es", og: "es_ES", change: "Elegir idioma" },
} as const;

export const payloadLocalization = {
  locales: siteLocales.map(code => ({ code, label: localeInfo[code].label })),
  defaultLocale: payloadDefaultLocale,
  fallback: false,
};

export function isSiteLocale(value: string): value is SiteLocale {
  return siteLocales.includes(value as SiteLocale);
}
