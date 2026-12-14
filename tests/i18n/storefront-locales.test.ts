import { technicalDepartment } from "../../src/lib/catalog/inquiry";
import assert from "node:assert/strict";
import test from "node:test";
import { payloadLocalization, siteLocales } from "../../src/lib/i18n/config";
import { getPreferredLocaleFromAcceptLanguage, localizeInternalHref, parseLocalizedPublicPath } from "../../src/lib/i18n/routing";
import { getUiDictionary } from "../../src/lib/i18n/uiDictionary";
import { catalogLabel } from "../../src/lib/i18n/catalogLabels";
import { localizedCatalogHref } from "../../src/lib/catalog/selection";
import { alternates, recordAlternates } from "../../src/lib/i18n/metadata";

test("language matching respects region, weights and disabled preferences", () => {
  assert.equal(getPreferredLocaleFromAcceptLanguage("pt-BR,es;q=0.8"), "pt-br");
  assert.equal(getPreferredLocaleFromAcceptLanguage("pt-PT"), "pt-br");
  assert.equal(getPreferredLocaleFromAcceptLanguage("pt;q=0,es-MX;q=0.8"), "es");
  assert.equal(getPreferredLocaleFromAcceptLanguage("fr,en-US;q=0.9,pt;q=0.5"), "en");
  assert.equal(payloadLocalization.defaultLocale, "tr");
  assert.equal(technicalDepartment(["Vendas", "Suporte técnico"]), 1);
  assert.equal(technicalDepartment(["Ventas", "Asistencia técnica"]), 1);
});

test("all locales retain internal routes and only whitelisted state", () => {
  for (const lang of siteLocales) {
    const path = "/" + lang + "/products/punch";
    assert.equal(parseLocalizedPublicPath(path)?.internalPath, "/urunler/punch");
    assert.equal(localizeInternalHref("/tr/products/punch?sku=XS", lang), path + "?sku=XS");
    assert.equal(localizedCatalogHref(path, new URLSearchParams("sku=XS&token=secret")), path + "?sku=XS");
    assert.equal(localizedCatalogHref("/" + lang + "/products", new URLSearchParams("category=fue&q=XS&page=2")), "/" + lang + "/products?q=XS&category=fue&page=2");
  }
  assert.equal(catalogLabel("Renk", "pt-br"), "Cor");
  assert.equal(catalogLabel("Uç Uzunluğu", "es"), "Longitud de la punta");
  for (const lang of ["pt-br","es"] as const) {
    for (const [group,labels] of Object.entries(getUiDictionary("en"))) {
      const other = Object.entries(getUiDictionary(lang)).find(([name])=> name === group)?.[1];
      assert.deepEqual(Object.keys(other || {}), Object.keys(labels));
    }
  }
});

test("SEO includes region-specific Portuguese and only published translations", async () => {
  assert.equal(alternates("es", lang => "/" + lang).languages["pt-BR"], "/pt-br");
  const record = { _status: "published", slug: { en: "a", tr: "b", "pt-br": "c", es: "" } };
  const mock = { findByID: async () => record } as unknown as Parameters<typeof recordAlternates>[0];
  const result = await recordAlternates(mock, "products", "en", 1, "a");
  assert.deepEqual(result.languages, { en: "/en/products/a", tr: "/tr/products/b", "pt-BR": "/pt-br/products/c" });
});
