import assert from "node:assert/strict";
import test from "node:test";
import { contactCode, contactHref, certificateGroup, technicalDepartment } from "../../src/lib/catalog/inquiry";
import { localizedCatalogHref, shareSelection, resolveVariant } from "../../src/lib/catalog/selection";
import { presentAttribute, validatePalette } from "../../src/lib/catalog/finish-swatch";
import stoolPhotos from "../../scripts/catalog-assets/stool-photos.json";

test("share only the chosen public variant, including its id when two bases share a code", () => {
  const rows = [{ id: "1", sku: "ST-1" }, { id: "2", sku: "ST-1" }, { id: "3", sku: "ST-2" }, { id: "4", sku: "" }];
  for (const row of rows) {
    const path = shareSelection("/tr/products/stool", row, rows);
    const params = new URL(path, "https://test.example").searchParams;
    assert.equal(resolveVariant(rows, params.get("sku") ?? "", params.get("variant") ?? ""), row);
    assert.equal(params.has("variant"), row.id !== "3");
  }
  assert.equal(shareSelection("/en/products/stool", undefined, rows), "/en/products/stool");
  assert.equal(shareSelection("/tr/products/stool", { ...rows[0], isActive: false }, rows), "/tr/products/stool");
});

test("contact form receives a validated public reference and selects the right department", () => {
  assert.equal(contactHref("tr", "110-094 S-303"), "/tr/contact?topic=technical&sku=110-094+S-303#contact-form");
  assert.equal(contactHref("en", " CV-14 "), "/en/contact?topic=technical&sku=CV-14#contact-form");
  for (const value of ["&admin=yes", "secret\r\nline", "b".repeat(81), "<b>", "x@example.com"]) {
    assert.equal(contactCode(value), "");
  }
  assert.equal(technicalDepartment(["Teknik destek", "Satış"]), 0);
  assert.equal(technicalDepartment(["Sales", "Distribution", "Technical support"]), 2);
  assert.equal(technicalDepartment(["Satış", "Bayilik"]), 0);
});

test("language switch keeps public support and certificate context but drops unrelated fields", () => {
  const params = new URLSearchParams("sku=CV-14&topic=technical&email=private&group=quality&edit=a");
  assert.equal(localizedCatalogHref("/en/contact", params), "/en/contact?topic=technical&sku=CV-14#contact-form");
  assert.equal(localizedCatalogHref("/tr/certificates", params), "/tr/certificates?group=quality");
  assert.equal(certificateGroup("quality"), 2);
  assert.equal(certificateGroup("does-not-exist"), 0);
  assert.equal(localizedCatalogHref("/en/contact", new URLSearchParams("topic=bad")), "/en/contact");
});

test("every stool photo has a matching swatch independent of the base", () => {
  const tones = new Set();
  for (const options of Object.values(stoolPhotos)) {
    const labels = Object.keys(options).map(key => key.split(" / ")[0]);
    const { swatches } = presentAttribute({ name: "Döşeme", values: [...new Set(labels)].join("-") });
    for (const label of labels) {
      assert.match(swatches[label], /^#[a-f0-9]{6}$/);
      tones.add(swatches[label]);
    }
    assert.ok(swatches.Mavi);
  }
  assert.equal(tones.size, 14);
  const fabric = "Beyaz-Mavi-Bordo-Siyah-Koyu Gri-Turuncu-Açık Yeşil-Açık Gri-Mürdüm-Vizon-Bej";
  const current = { name: "Döşeme", values: fabric, swatchColors: { Mavi: "#99d7e7" } };
  assert.equal(presentAttribute(current).swatches.Mavi, "#99d7e7");
  assert.equal(presentAttribute({ ...current, values: fabric + "-Yeni" }).swatches.Mavi, "#99d7e7");
});

test("automatic swatches are independent of product identity and leave equipment and model names intact", () => {
  const attr = { id: "a", name: "Renk", values: " Beyaz - Siyah - Kırmızı - Pembe " };
  const result = presentAttribute(attr);
  assert.deepEqual(Object.keys(result.swatches), ["Beyaz", "Siyah", "Kırmızı", "Pembe"]);
  assert.equal(result.id, "a");
  assert.equal(result.values, attr.values);
  for (const name of ["Kapak rengi", "RENK", "Gövde Rengi", "Colour", "Color", "Upholstery"]) {
    assert.equal(Object.keys(presentAttribute({ name, values: "Gümüş - KIRMIZI - Gri - Pink" }).swatches).length, 4);
  }
  for (const name of ["Model", "Piyasemen", "Motor", "Çap", "Yıldız Ayak Kaplaması"]) {
    assert.deepEqual(presentAttribute({ ...attr, name }).swatches, {});
  }
});

test("text mode hides colors without enabling inheritance from another colour", () => {
  const attr = { name: "Renk", values: "Mavi-Siyah", swatchMode: "text" as const, swatchColors: { Mavi: "#bbbbbb" } };
  assert.deepEqual(presentAttribute(attr).swatches, {});
  assert.equal(presentAttribute(attr).colorOption, true);
});

test("any option can use a product override or the shared palette and unmatched choices stay selectable", () => {
  const attr = { name: "Kaplama", values: "Gece Mavisi-Yeni-Krom", swatchMode: "color" as const };
  const shared = { "gece mavisi": "#123456", Krom: "#abcdef" };
  const local = { "Gece Mavisi": "#010203" };
  const result = presentAttribute({ ...attr, swatchColors: local }, shared);
  assert.deepEqual(result.swatches, { "Gece Mavisi": "#010203", Krom: "#abcdef" });
  assert.equal(result.values, attr.values);
  assert.equal(presentAttribute(attr, shared).swatches["Gece Mavisi"], "#123456");
  assert.equal(presentAttribute({ ...attr, values: "Krom-Gece Mavisi" }, shared).swatches.Krom, "#abcdef");
});

test("palette validation accepts six-digit colors only and rejects ambiguous names and unsafe CSS", () => {
  for (const input of [[], true, 12, { X: "url(x)" }, { " ": "#222222" }, { X: "red" }, { Mavi: "#555555", " MAVİ ": "#123456" }]) {
    assert.notEqual(validatePalette(input), true);
  }
  assert.equal(validatePalette(null), true);
  assert.equal(validatePalette({ Mercan: "#efCB88" }), true);
  assert.deepEqual(presentAttribute({ name: "Renk", values: "A", swatchColors: { A: "#abcd" } }).swatches, {});
});
