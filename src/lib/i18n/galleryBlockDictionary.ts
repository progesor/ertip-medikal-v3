import type { SiteLocale } from "@/lib/i18n/config";

const galleryBlockDictionaries = {
  tr: {
    imageFallback: "Galeri görseli",
    enlargeSuffix: "görselini büyüt",
    selectToEnlarge: "Görselleri büyütmek için seçin",
    viewer: "Galeri görüntüleyici",
    close: "Galeriyi kapat",
    previous: "Önceki görsel",
    next: "Sonraki görsel",
  },
  en: {
    imageFallback: "Gallery image",
    enlargeSuffix: "enlarge image",
    selectToEnlarge: "Select an image to enlarge",
    viewer: "Gallery viewer",
    close: "Close gallery",
    previous: "Previous image",
    next: "Next image",
  },
"pt-br": {
  "imageFallback": "Imagem da galeria",
  "enlargeSuffix": "ampliar imagem",
  "selectToEnlarge": "Selecione uma imagem para ampliar",
  "viewer": "Visualizador da galeria",
  "close": "Fechar galeria",
  "previous": "Imagem anterior",
  "next": "Próxima imagem"
},
"es": {
  "imageFallback": "Imagen de la galería",
  "enlargeSuffix": "ampliar imagen",
  "selectToEnlarge": "Seleccione una imagen para ampliarla",
  "viewer": "Visor de la galería",
  "close": "Cerrar galería",
  "previous": "Imagen anterior",
  "next": "Imagen siguiente"
},
} as const satisfies Record<SiteLocale, Record<string, string>>;

export function getGalleryBlockDictionary(locale: SiteLocale) {
  return galleryBlockDictionaries[locale];
}
