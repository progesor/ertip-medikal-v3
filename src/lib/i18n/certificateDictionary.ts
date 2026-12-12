import type { SiteLocale } from "@/lib/i18n/config";

const certificateDictionaries = {
  tr: {
    trustBadge: "Kurumsal Güven",
    defaultTitle: "Sertifikalarımız",
    previous: "Önceki sertifika",
    next: "Sonraki sertifika",
    close: "Sertifika görüntüleyicisini kapat",
    zoom: "Yakınlaştır",
    fit: "Ekrana sığdır",
    language: "Belge dili",
    issuer: "Düzenleyen kurum",
    document: "Belge",
    viewPdf: "PDF’i aç",
    original: "Tam boy aç",
    previewUnavailable: "Önizleme yüklenemedi.",
  },
  en: {
    trustBadge: "Corporate Assurance",
    defaultTitle: "Our Certificates",
    previous: "Previous certificate",
    next: "Next certificate",
    close: "Close certificate viewer",
    zoom: "Zoom in",
    fit: "Fit to screen",
    language: "Document language",
    issuer: "Issued by",
    document: "Document",
    viewPdf: "Open PDF",
    original: "Open original",
    previewUnavailable: "Preview unavailable.",
  },
} as const satisfies Record<SiteLocale, Record<string, string>>;

export function getCertificateDictionary(locale: SiteLocale) {
  return certificateDictionaries[locale];
}
