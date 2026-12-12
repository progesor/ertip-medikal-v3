import assert from "node:assert/strict";
import test from "node:test";
import { contactCode, contactHref, certificateGroup, technicalDepartment } from "../../src/lib/catalog/inquiry";
import { localizedCatalogHref, shareSelection, resolveVariant } from "../../src/lib/catalog/selection";
import { finishSwatch } from "../../src/lib/catalog/finish-swatch";
import stoolPhotos from "../../src/lib/catalog/stool-photos.json";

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
  for (const [slug, options] of Object.entries(stoolPhotos)) {
    for (const key of Object.keys(options)) {
      const tone = finishSwatch(false, slug, key.split(" / ")[0]);
      assert.match(tone ?? "", /^#[a-f0-9]{6}$/);
      tones.add(tone);
    }
  }
  assert.equal(tones.size, 14);
  assert.notEqual(finishSwatch(true, "chair", "Mavi"), finishSwatch(false, "medical-operator-stool-with-oval-backrest", "Mavi"));
  assert.equal(finishSwatch(false, "unknown", "Mavi"), undefined);
});
