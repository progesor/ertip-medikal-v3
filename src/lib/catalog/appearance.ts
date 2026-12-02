import type {
  CatalogConfig,
  CatalogPage,
  CatalogProduct,
} from "@/types/catalog";

export const catalogColorStyles = [
  {
    id: "classic",
    title: "Sade",
    description: "Beyaz sayfalar, ince çizgiler. Az renk, net ürün bilgisi.",
  },
  {
    id: "bands",
    title: "Renkli şeritler",
    description:
      "Güçlü bölüm başlıkları, renkli kenarlar ve hafif tablo şeritleri.",
  },
  {
    id: "cards",
    title: "Renkli kartlar",
    description:
      "Yumuşak renkli sayfada beyaz kartlar ve belirgin ürün başlıkları.",
  },
  {
    id: "editorial",
    title: "Editoryal",
    description:
      "Geniş renk blokları, büyük görsel alanları ve iki renkli detaylar.",
  },
  {
    id: "duotone",
    title: "Çift ton",
    description:
      "İki rengin birlikte çalıştığı çerçeveler, rozetler ve kontrast bölümler.",
  },
] as const;

export const catalogPalettes = [
  { title: "Okyanus", primary: "#2456a6", secondary: "#16a6b6" },
  { title: "Safir", primary: "#303f91", secondary: "#8b6ec9" },
  { title: "Terracotta", primary: "#a34432", secondary: "#d69739" },
  { title: "Erik", primary: "#653b73", secondary: "#db7970" },
  { title: "Grafit", primary: "#293e50", secondary: "#b78b4d" },
] as const;

function channels(hex: string) {
  return [1, 3, 5].map((offset) => parseInt(hex.slice(offset, offset + 2), 16));
}

export function mixCatalogColor(hex: string, target: string, weight: number) {
  const other = channels(target);
  return (
    "#" +
    channels(hex)
      .map((value, i) =>
        Math.round(value * (1 - weight) + other[i] * weight)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Choose a readable foreground even when the editor selects yellow or white.
export function catalogContrastColor(background: string) {
  return luminance(background) > 0.179 ? "#000000" : "#ffffff";
}

export function catalogColorVariables(primary: string, secondary: string) {
  return {
    "--accent": primary,
    "--accent-ink": mixCatalogColor(primary, "#102030", 0.65),
    "--on-accent": catalogContrastColor(primary),
    "--accent-soft": mixCatalogColor(primary, "#ffffff", 0.89),
    "--accent-wash": mixCatalogColor(primary, "#ffffff", 0.96),
    "--accent-line": mixCatalogColor(primary, "#ffffff", 0.65),
    "--secondary": secondary,
    "--secondary-soft": mixCatalogColor(secondary, "#ffffff", 0.86),
    "--on-secondary": catalogContrastColor(secondary),
  };
}

export function catalogColorCSS(primary: string, secondary: string) {
  return Object.entries(catalogColorVariables(primary, secondary))
    .map(([key, value]) => key + ":" + value)
    .join(";");
}

export function catalogCategoryColor(
  config: CatalogConfig,
  product?: CatalogProduct,
) {
  if (config.colorMode !== "category" || !product) return config.color;
  const key = String(
    config.groupLevel === "top"
      ? (product.sectionId ??
          product.categoryId ??
          product.sectionTitle ??
          product.category)
      : (product.categoryId ?? product.category),
  );
  let hash = 0;
  for (const character of key)
    hash = (hash * 31 + character.charCodeAt(0)) >>> 0;
  // Category colours all derive from the two user-selected colours.
  const colors = [
    config.color,
    config.secondaryColor,
    mixCatalogColor(config.color, config.secondaryColor, 0.35),
    mixCatalogColor(config.secondaryColor, config.color, 0.3),
    mixCatalogColor(config.color, "#102030", 0.3),
    mixCatalogColor(config.secondaryColor, "#102030", 0.3),
  ];
  return colors[hash % colors.length];
}

export function catalogPageColor(
  config: CatalogConfig,
  page: CatalogPage,
  product?: CatalogProduct,
) {
  return page.accent || catalogCategoryColor(config, product);
}
