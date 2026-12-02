import assert from "node:assert/strict";
import test from "node:test";
import {
  catalogConfigSchema,
  catalogPageSchema,
} from "../../src/lib/catalog/schema";
import {
  catalogColorStyles,
  catalogContrastColor,
  catalogCategoryColor,
  catalogPageColor,
} from "../../src/lib/catalog/appearance";
import { applyCatalogPreset } from "../../src/lib/catalog/presets";
import { renderCatalog } from "../../src/lib/catalog/render";
import type { CatalogProduct } from "../../src/types/catalog";

test("existing saved catalogs keep the classic style and colour rules survive layout presets", () => {
  const original = catalogConfigSchema.parse({
    color: "#a34432",
    density: "9",
  });
  assert.equal(original.colorStyle, "classic");
  for (const style of catalogColorStyles) {
    const config = catalogConfigSchema.parse({
      ...original,
      colorStyle: style.id,
      colorMode: "category",
      secondaryColor: "#ffff00",
    });
    for (const preset of [
      "overview",
      "directory",
      "brochure",
      "collection",
    ] as const) {
      const next = applyCatalogPreset(config, preset);
      assert.equal(next.colorStyle, style.id);
      assert.equal(next.colorMode, "category");
      assert.equal(next.secondaryColor, "#ffff00");
    }
  }
  assert.equal(catalogPageSchema.parse({ id: "old" }).colorStyle, undefined);
  for (const input of [
    { colorStyle: "custom;display:none" },
    { secondaryColor: "url(x)" },
    { colorMode: "random" },
  ])
    assert.equal(catalogConfigSchema.safeParse(input).success, false);
});

test("light and dark custom colours always have a contrasting text colour", () => {
  function luminance(hex: string) {
    const rgb = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((s) => (s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  }
  for (const background of [
    "#ffffff",
    "#ffff00",
    "#000000",
    "#16a6b6",
    "#2456a6",
    "#777777",
    "#ff0000",
    "#00ff00",
  ]) {
    const levels = [
      luminance(background),
      luminance(catalogContrastColor(background)),
    ].sort((a, b) => b - a);
    assert.ok((levels[0] + 0.05) / (levels[1] + 0.05) >= 4.5, background);
  }
});

test("category colours survive translated titles and explicit page colours win", () => {
  const config = catalogConfigSchema.parse({ colorMode: "category" });
  const product = {
    sectionId: 17,
    categoryId: 23,
    category: "Pensetler",
  } as CatalogProduct;
  assert.equal(
    catalogCategoryColor(config, product),
    catalogCategoryColor(config, { ...product, category: "Forceps" }),
  );
  const page = catalogPageSchema.parse({
    id: "mixed",
    accent: "#ffffff",
    colorStyle: "duotone",
  });
  assert.equal(catalogPageColor(config, page, product), "#ffffff");
  const html = renderCatalog({
    title: "Renk testi",
    products: [],
    coverImage: null,
    warnings: [],
    createdAt: "",
    config: catalogConfigSchema.parse({
      ...config,
      pageMode: "manual",
      colorStyle: "cards",
      pages: [{ ...page, kind: "divider", title: "Bölüm" }],
    }),
  });
  assert.ok(html.includes('data-color-style="duotone"'));
  assert.ok(html.includes("--on-accent:#000000"));
});
