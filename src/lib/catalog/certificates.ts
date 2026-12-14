import { storefrontText } from "@/lib/i18n/storefrontText";
import type { Certificate } from "@/types";
import { certificateGroup } from "./inquiry";
import { catalogText } from "./selection";

export function certificateInfo(cert: Certificate, language: boolean | import("@/lib/i18n/config").SiteLocale) {
  const locale = typeof language === "boolean" ? (language ? "en" : "tr") : language;
  const names = { tr: storefrontText(locale, "Türkçe", "Turkish"), en: storefrontText(locale, "İngilizce", "English"), both: storefrontText(locale, "Türkçe ve İngilizce", "Turkish & English"), other: storefrontText(locale, "Diğer", "Other") };
  const lang = cert.documentLanguage ? names[cert.documentLanguage] : "";
  const label = [cert.name, lang].filter(Boolean).join(" · ");
  const terms = catalogText([label, cert.issuer, cert.description].filter(Boolean).join(" "));
  return { ...cert, group: certificateGroup(cert.documentGroup ?? null), lang, label, terms };
}

export function certificateMatches(doc: ReturnType<typeof certificateInfo>, query: string, language: string) {
  if (language && doc.documentLanguage !== language &&
    !(doc.documentLanguage === "both" && (language === "tr" || language === "en"))) return false;
  const compact = (value: string) => value.replace(/[\s-]/g, "");
  return catalogText(query).trim().split(/\s+/).every(token =>
    doc.terms.includes(token) || (/\d/.test(token) && compact(doc.terms).includes(compact(token))));
}
