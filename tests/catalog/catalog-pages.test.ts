import { test } from "node:test";
import assert from "node:assert/strict";
import { categoryIntro, categoryPath, categoryScope, publishedCategories } from "../../src/lib/catalog/category-pages";
import { certificateInfo, certificateMatches } from "../../src/lib/catalog/certificates";

test("category pages include descendants once, with no orphaned empty branches or infinite cycles", () => {
  const categories = [{ id: 3, parent: { id: 2 } }, { id: 2, parent: 1 }, { id: 1 }, { id: 4 }];
  const published = publishedCategories(categories, [{ category: [3, { id: 2 }, 3] }]);
  assert.deepEqual(published.map(row => row.id), [3, 2, 1]);
  assert.deepEqual(categoryScope(published, categories[2]), [1, 2, 3]);
  const cycle = [{ id: 1, parent: 2 }, { id: 2, parent: 1 }];
  assert.equal(publishedCategories(cycle, [{ category: [1] }]).length, 2);
  assert.deepEqual(categoryScope(cycle, cycle[0]), [1, 2]);
});

test("canonical URLs preserve page and category without duplicating the first page", () => {
  assert.equal(categoryPath("tr"), "/tr/products");
  assert.equal(categoryPath("tr", "fue-micromotors", 1), "/tr/products?category=fue-micromotors");
  assert.equal(categoryPath("en", "tools & stands", 2), "/en/products?category=tools+%26+stands&page=2");
  assert.equal(categoryPath("en", undefined, 3), "/en/products?page=3");
});

test("certificate filters are independent of filenames and search name, issuer and description", () => {
  const row = { id: "1", image: { url: "/ce_en.jpg" }, name: "ISO 13485", issuer: "İstanbul", description: "Belge" };
  const plain = certificateInfo(row, false);
  assert.equal(plain.group, 0);
  assert.equal(plain.lang, "");
  assert.equal(certificateMatches(plain, "", "en"), false);
  const doc = certificateInfo({ ...row, documentGroup: "quality", documentLanguage: "both" }, false);
  assert.equal(doc.group, 2);
  assert.ok(certificateMatches(doc, "iso13485 istanbul belge", "tr"));
  assert.ok(certificateMatches(doc, "ISO-13485", "en"));
  assert.equal(certificateMatches(doc, "9001", "en"), false);
  assert.equal(certificateMatches(doc, "", "other"), false);
});

test("long introductions keep a complete opening sentence and all remaining text", () => {
  const first = "0.9 mm çap seçeneği.";
  const rest = "Diğer çaplar ve tipler. ".repeat(9).trim();
  assert.deepEqual(categoryIntro(first + " " + rest), { lead: first, rest });
  assert.deepEqual(categoryIntro(first), { lead: first, rest: "" });
  assert.deepEqual(categoryIntro(null), { lead: "", rest: "" });
});
