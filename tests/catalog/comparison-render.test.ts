import assert from "node:assert/strict";
import test from "node:test";
import { previewCatalog } from "../../src/lib/catalog/pdf";
import {
  comparisonPages,
  comparisonSnapshot,
} from "../../src/lib/catalog/comparison";
import { catalogConfigSchema } from "../../src/lib/catalog/schema";
import type { CatalogSnapshot } from "../../src/types/catalog";

// Opt in with CATALOG_CHROMIUM_PATH. This runs the production PDF layout engine,
// not an imitation of its measurements; no database or network is required.
const enabled = !!process.env.CATALOG_CHROMIUM_PATH;
function sample(extreme = false): CatalogSnapshot {
  return {
    title: "Uzun içerik karşılaştırması",
    createdAt: "2026-12-02",
    exportFormat: "comparison-pdf",
    coverImage: null,
    warnings: [],
    config: catalogConfigSchema.parse({}),
    products: Array.from({ length: 9 }, (_, index) => ({
      id: index + 1,
      title: `${index + 1} · ${"Çok Amaçlı Medikal Uygulama Koltuğu ve Ayarlanabilir Aksesuarları ".repeat(extreme ? 50 : 3)}`,
      sku: `SKU-${index + 1}-` + "1234567890".repeat(extreme ? 70 : 11),
      category: "Medikal ürünler",
      updatedAt: "",
      description:
        "Uzun ürün açıklaması, profesyonel kullanım seçenekleri ve uygulama detayları. ".repeat(
          50,
        ),
      specs: Array.from({ length: 6 }, (_, i) => ({
        key: `Özellik ${i} ` + "Teknik seçenekler ".repeat(10),
        value:
          "0,6 / 0,7 / 0,8 / 0,9 / 1,0 mm - Standart ve özel üretim seçenekleri. ".repeat(
            20,
          ),
      })),
      image: null,
      gallery: [],
      options: [],
      dimensions: "",
      packaging: [],
      link: "",
    })),
  };
}

for (const extreme of [false, true]) {
  test(
    `comparison adapts ${extreme ? "extreme identities" : "long descriptions and tables"} without dropping a product`,
    { skip: !enabled, timeout: 120000 },
    async () => {
      const snapshot = sample(extreme),
        before = JSON.stringify(snapshot);
      const result = await previewCatalog(snapshot);
      const expected = comparisonPages(comparisonSnapshot(snapshot));
      const samples = result.sheets.filter((s) => s.kind === "products");
      assert.equal(samples.length, 35);
      for (const plan of expected) {
        assert.deepEqual(
          samples.find((s) => s.id === plan.id)?.productIds,
          plan.productIds,
        );
      }
      assert.equal(JSON.stringify(snapshot), before);
      assert.match(result.html, /Demo: /);
      // Every colour for one layout uses the same adaptation level.
      const levels = new Map<string, Set<string>>();
      for (const tag of result.html.match(
        /<section\b[^>]*data-plan="comparison-[^"]*"[^>]*>/g,
      ) || []) {
        const id = tag.match(/data-plan="([^"]+)"/)![1];
        if (id === "comparison-identities") continue;
        const group = id.replace(/-[^-]+$/, "");
        if (!levels.has(group)) levels.set(group, new Set());
        levels.get(group)!.add(tag.match(/data-fit="([^"]+)"/)?.[1] || "0");
      }
      assert.equal(levels.size, 7);
      for (const values of levels.values()) assert.equal(values.size, 1);
      if (extreme) {
        assert.ok(result.sheets.some((s) => s.kind === "notes"));
        // Full SKU is retained in the appendix even when the sample is abbreviated.
        for (const p of snapshot.products)
          assert.ok(result.html.includes(p.sku));
        const notes = Array.from(
          result.html.matchAll(
            /<div class="identity-list"[^>]*>([\s\S]*?)<\/div>/g,
          ),
          (match) => match[1].replace(/<[^>]*>/g, ""),
        ).join("");
        for (const p of snapshot.products)
          assert.ok(notes.includes(p.title), `Missing full title: ${p.id}`);
        assert.ok(result.pages > 35);
      }
    },
  );
}

test(
  "ordinary English samples retain their full copy without adaptation or appendices",
  { skip: !enabled, timeout: 120000 },
  async () => {
    const snapshot = sample();
    snapshot.config.locale = "en";
    snapshot.products = snapshot.products.map((p, i) => ({
      ...p,
      title: `Medical product ${i + 1}`,
      sku: `SKU-${i + 1}`,
      description: "Short product description.",
      specs: [{ key: "Material", value: "Stainless steel" }],
    }));
    const result = await previewCatalog(snapshot);
    assert.equal(result.pages, 35);
    assert.ok(!/<section\b[^>]*data-fit=/.test(result.html));
    assert.ok(!result.sheets.some((s) => s.kind === "notes"));
    assert.match(result.html, /Short product description\./);
    assert.match(result.html, /Stainless steel/);
  },
);
