import type { CatalogPage, CatalogSnapshot } from "@/types/catalog";
import { catalogColorStyles } from "./appearance";
import { catalogConfigSchema, catalogPageSchema } from "./schema";

export const catalogComparisonLayouts = [
  {
    id: "spotlight",
    title: "1 ürün · Vitrin",
    en: "1 product · Spotlight",
    density: "1",
    layout: "spotlight",
  },
  {
    id: "two-grid",
    title: "2 ürün · Yan yana",
    en: "2 products · Side by side",
    density: "2",
    layout: "grid",
  },
  {
    id: "two-rows",
    title: "2 ürün · Satırlar",
    en: "2 products · Rows",
    density: "2",
    layout: "rows",
  },
  {
    id: "four",
    title: "4 ürün · Izgara",
    en: "4 products · Grid",
    density: "4",
    layout: "grid",
  },
  {
    id: "six",
    title: "6 ürün · Izgara",
    en: "6 products · Grid",
    density: "6",
    layout: "grid",
  },
  {
    id: "nine",
    title: "9 ürün · Izgara",
    en: "9 products · Grid",
    density: "9",
    layout: "grid",
  },
  {
    id: "sections",
    title: "4 ürün · İki bölüm",
    en: "4 products · Two sections",
    density: "4",
    layout: "grid",
  },
] as const;
export const catalogComparisonPageCount =
  catalogComparisonLayouts.length * catalogColorStyles.length;

/** The sample is a separate export, never a replacement for the saved page plan. */
export function comparisonSnapshot(snapshot: CatalogSnapshot): CatalogSnapshot {
  if (snapshot.products.length < 9)
    throw Error(
      "Karşılaştırma PDF’i için en az 9 yayımlanmış ürün seçin. Tüm ürünler seçeneğini kullanabilirsiniz.",
    );
  return {
    ...snapshot,
    exportFormat: "comparison-pdf",
    products: snapshot.products.slice(0, 9),
    coverImage: null,
    config: catalogConfigSchema.parse({
      ...snapshot.config,
      paper: "A4",
      orientation: "portrait",
      pageMode: "manual",
      pages: [],
      cover: "none",
      backCover: false,
      toc: false,
      categoryDividers: true,
      adaptiveLayout: true,
      colorMode: "single",
      information: "essential",
      showSku: true,
      showSpecs: true,
      showVariants: false,
      showDimensions: false,
      showPackaging: false,
      showLinks: false,
    }),
  };
}

export function comparisonPages(snapshot: CatalogSnapshot): CatalogPage[] {
  const en = snapshot.config.locale === "en";
  const names = {
    classic: "Classic",
    bands: "Colour bands",
    cards: "Colour cards",
    editorial: "Editorial",
    duotone: "Duotone",
  };
  return catalogComparisonLayouts.flatMap((layout) => {
    const products = snapshot.products.slice(0, Number(layout.density));
    return catalogColorStyles.map((style) =>
      catalogPageSchema.parse({
        id: `comparison-${layout.id}-${style.id}`,
        title: `${en ? layout.en : layout.title} / ${en ? names[style.id] : style.title}`,
        density: layout.density,
        layout: layout.layout,
        colorStyle: style.id,
        description:
          Number(layout.density) >= 6 || layout.id === "sections"
            ? "none"
            : "short",
        specLimit: Number(layout.density) >= 6 ? 2 : 4,
        productIds: products.map((p) => p.id),
        sections:
          layout.id === "sections"
            ? [0, 2].map((start) => ({
                id: `sample-section-${start}`,
                title: en
                  ? `Product selection ${start / 2 + 1}`
                  : `Ürün seçkisi ${start / 2 + 1}`,
                productIds: products.slice(start, start + 2).map((p) => p.id),
                columns: 2,
              }))
            : undefined,
      }),
    );
  });
}
