import assert from "node:assert/strict";
import test from "node:test";
import {
  comparisonSnapshot,
  comparisonPages,
  catalogComparisonPageCount,
} from "../../src/lib/catalog/comparison";
import { catalogConfigSchema } from "../../src/lib/catalog/schema";
import { renderCatalog } from "../../src/lib/catalog/render";
import { catalogImageTargets } from "../../src/lib/catalog/imageSizing";
import type { CatalogProduct, CatalogSnapshot } from "../../src/types/catalog";

function fixture(): CatalogSnapshot {
  return {
    title: "Demo",
    createdAt: "2026-12-02",
    coverImage: null,
    warnings: [],
    config: catalogConfigSchema.parse({
      colorMode: "category",
      paper: "A5",
      pages: [{ id: "saved", productIds: [1] }],
      pageMode: "manual",
    }),
    products: Array.from(
      { length: 12 },
      (_, i) =>
        ({
          id: i + 1,
          title: `Ürün ${i + 1}`,
          sku: `SKU-${i + 1}`,
          category: "Ürünler",
          description: "Açıklama",
          specs: [],
          options: [],
          packaging: [],
          dimensions: "",
          updatedAt: "",
          link: "",
          gallery: [],
          image: {
            id: i + 1,
            filename: `${i}.png`,
            url: `/media/${i}.png`,
            width: 1000,
            height: 1000,
          },
        }) satisfies CatalogProduct,
    ),
  };
}

test("comparison contains every layout/style pair with the same real products and palette", () => {
  const original = fixture();
  const before = JSON.stringify(original);
  const sample = comparisonSnapshot(original);
  const pages = comparisonPages(sample);
  assert.equal(pages.length, catalogComparisonPageCount);
  assert.equal(pages.length, 35);
  assert.equal(new Set(pages.map((p) => p.id)).size, 35);
  assert.equal(sample.config.colorMode, "single");
  assert.equal(sample.config.color, original.config.color);
  assert.equal(sample.config.secondaryColor, original.config.secondaryColor);
  for (const page of pages) {
    assert.equal(page.productIds.length, Number(page.density));
    assert.deepEqual(
      page.productIds,
      sample.products.slice(0, Number(page.density)).map((p) => p.id),
    );
  }
  assert.equal(JSON.stringify(original), before);
  const html = renderCatalog(sample);
  assert.equal((html.match(/<template class="planned"/g) || []).length, 35);
  assert.equal(catalogImageTargets(sample).size, 9);
  assert.ok(!html.includes('data-kind="cover"'));
  assert.match(html, /comparison-sections-duotone/);
});

test("comparison does not silently repeat products to fill missing sample slots", () => {
  const original = fixture();
  original.products = original.products.slice(0, 8);
  assert.throws(() => comparisonSnapshot(original), /en az 9/);
});
