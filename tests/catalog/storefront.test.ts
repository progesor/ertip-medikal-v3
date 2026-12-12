import test from "node:test";
import assert from "node:assert/strict";
import { appendFilters, filterRows, catalogText, codeMatches, dimensionLabel, localizedCatalogHref, resolveVariant, selectionParams } from "../../src/lib/catalog/selection";
import { upsertCart } from "../../src/lib/catalog/cart";
import { productSchema, publicDocuments } from "../../src/lib/catalog/presentation";
import type { Product } from "../../src/payload-types";

const rows = ["CV-01", "CV-14", "110-094 S-303", "110-094-XS-303", "110-094-XSS-303", "ST", "ST", ""]
  .map((sku, index) => ({ id: String(index + 1), sku, isActive: true }));
test("catalog lookup keeps zeros, spaces, XS and XSS distinct", () => {
  assert.equal(resolveVariant(rows," cv-14 ", ""), rows[1]);
  assert.deepEqual(codeMatches(rows,"110-094  S-303"), [rows[2]]);
  assert.equal(resolveVariant(rows,rows[3].sku,""), rows[3]);
  assert.equal(resolveVariant(rows,"CV-1",""), undefined);
  assert.equal(resolveVariant([{ ...rows[0], isActive:false }],"CV-01","1"), undefined);
  assert.equal(resolveVariant(rows,"CV-14","1"), undefined);
});
test("shared codes need an explicit row, unnumbered variants round-trip by row", () => {
  assert.equal(resolveVariant(rows,"ST",""), undefined);
  for (const row of rows) {
    const params = selectionParams(row,rows);
    assert.equal(resolveVariant(rows,params.get("sku") || "",params.get("variant") || ""), row);
  }
});
test("only catalog state survives language changes", () => {
  const params = new URLSearchParams("q=cv-14&category=punch&page=2&sku=CV-14&variant=2&email=private&feature=colour&value=blue");
  assert.equal(localizedCatalogHref("/en/products",params), "/en/products?q=cv-14&category=punches&page=2&feature=colour&value=blue");
  assert.equal(localizedCatalogHref("/tr/products/chair",params), "/tr/products/chair?sku=CV-14&variant=2");
  assert.equal(localizedCatalogHref("/tr",params), "/tr");
  assert.equal(catalogText("MAVİ 0,9"), "mavi 0.9");
  assert.equal(dimensionLabel("Çap",["0.9","1.0"]), " (mm)");
  assert.equal(dimensionLabel("Uzunluk",["2 mm"]), "");
});
test("category filters must all match one row and keep their pairing between locales", () => {
  const rows = [
    {productId:94,id:"first",selection:{Döşeme:"Mavi",Motor:"4 motorlu"}},
    {productId:94,id:"next",selection:{Döşeme:"Mavi",Motor:"3 motorlu"}},
    {productId:95,id:"other",selection:{Döşeme:"Beyaz",Motor:"3 motorlu"}},
    {productId:95,id:"four",selection:{Döşeme:"Mavi",Motor:"4 motorlu"}},
  ];
  const filters = new Map([["Döşeme","Mavi"],["Motor","3 motorlu"]]);
  const result = filterRows(rows, filters);
  assert.deepEqual([...result.match],[[94,"next"]]);
  assert.deepEqual([...result.choices.get("Döşeme")!], ["Mavi","Beyaz"]);
  const params = appendFilters(new URLSearchParams("category=chairs"),filters);
  const changed = new URL(localizedCatalogHref("/en/products",params),"https://example.org").searchParams;
  assert.deepEqual(changed.getAll("feature"),["Döşeme","Motor"]);
  assert.deepEqual(changed.getAll("value"),["Mavi","3 motorlu"]);
});
test("edit preserves quantities, merges duplicates, never replaces unrelated selections", () => {
  const a = { id: "94", slug:"chair", title:"chair", variant:"Blue", sku:"ST", combinationKey:"Blue", quantity:3, image:"" };
  const b = { ...a, combinationKey:"White", variant:"White", quantity:2 };
  const cart = [a,b];
  assert.deepEqual(upsertCart(cart,a,a),cart);
  assert.deepEqual(upsertCart([a],b,a),[{ ...b, quantity:3 }]);
  assert.deepEqual(upsertCart(cart,b,a),[{ ...b,quantity:5 }]);
  assert.deepEqual(upsertCart(cart,a,b),[{ ...a,quantity:5 }]);
  assert.deepEqual(upsertCart([b],b,a),[b]);
  assert.equal(upsertCart([a],b).length,2);
});
test("stock metadata escapes HTML and omits unpublished prices", () => {
  const schema = productSchema({title:"</script>", variants:rows} as unknown as Product,"https://example.org/tr/products/one");
  assert.ok(!schema.includes("<"));
  assert.equal(JSON.parse(schema).offers.availability,"https://schema.org/InStock");
  assert.equal("price" in JSON.parse(schema).offers, false);
  assert.equal(JSON.parse(productSchema({ variants:[{isActive:false}] } as Product,"https://example.org")).offers,undefined);
});
test("pending files never reach the public documents tab", () => {
  const file = { url: "/manual.pdf" };
  assert.deepEqual(publicDocuments([{label:"ddd",file},{label:"Guide",file},{label:"Test",file:3}] as Product["publicDocs"]),
    [{id:undefined,label:"Guide",file}]);
});
