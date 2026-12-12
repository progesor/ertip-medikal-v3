import type { Certificate } from "@/types";
import { certificateGroup } from "./inquiry";
import { catalogText } from "./selection";

export function certificateInfo(cert: Certificate, en: boolean) {
  const names = en
    ? { tr: "Turkish", en: "English", both: "Turkish & English", other: "Other" }
    : { tr: "Türkçe", en: "İngilizce", both: "Türkçe ve İngilizce", other: "Diğer" };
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
