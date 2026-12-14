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
"pt-br": {
  "trustBadge": "Garantia institucional",
  "defaultTitle": "Nossos certificados",
  "previous": "Certificado anterior",
  "next": "Próximo certificado",
  "close": "Fechar visualizador de certificados",
  "zoom": "Ampliar",
  "fit": "Ajustar à tela",
  "language": "Idioma do documento",
  "issuer": "Emitido por",
  "document": "Documento",
  "viewPdf": "Abrir PDF",
  "original": "Abrir original",
  "previewUnavailable": "Prévia indisponível."
},
"es": {
  "trustBadge": "Garantía institucional",
  "defaultTitle": "Nuestros certificados",
  "previous": "Certificado anterior",
  "next": "Certificado siguiente",
  "close": "Cerrar visor de certificados",
  "zoom": "Ampliar",
  "fit": "Ajustar a la pantalla",
  "language": "Idioma del documento",
  "issuer": "Emitido por",
  "document": "Documento",
  "viewPdf": "Abrir PDF",
  "original": "Abrir original",
  "previewUnavailable": "Vista previa no disponible."
},
} as const satisfies Record<SiteLocale, Record<string, string>>;

export function getCertificateDictionary(locale: SiteLocale) {
  return certificateDictionaries[locale];
}
