import assert from "node:assert/strict";
import test from "node:test";
import type { Product } from "../../src/payload-types";
import { pickedProduct, internalLink } from "../../src/lib/catalog/page-showcase";
import { Pages } from "../../src/collections/Pages";

const image = { id: 7, url: "/api/media/file/picture.webp", mimeType: "image/webp", alt: "Picture", createdAt: "", updatedAt: "" };
const item = {
  id: 4000, title: "Example", slug: "sample", _status: "published",
  mainImage: image, showProductFilm: true,
  promoFilm: { ...image, id: 8, url: "/api/media/file/movie.mp4", mimeType: "video/mp4" },
} as Product;
const none = new Set<string>();

test("the three presentation blocks are available to any page layout", () => {
  const tabs = Pages.fields.find(field => field.type === "tabs");
  const layout = tabs?.tabs[0].fields.find(field => "name" in field && field.name === "layout");
  assert.ok(layout?.type === "blocks");
  const slugs = layout.blocks.map(block => block.slug);
  for (const slug of ["productScene", "productStage", "actionGuide", "hero", "productCategoryShowcase"]) {
    assert.equal(slugs.filter(name => name === slug).length, 1);
  }
});

test("published picks resolve to the right locale, ignoring drafts and missing relationships", () => {
  assert.equal(pickedProduct({ product: item }, "tr", none)?.href, "/tr/products/sample");
  assert.equal(pickedProduct({ product: item }, "en", none)?.href, "/en/products/sample");
  assert.equal(pickedProduct({ product: 43 }, "tr", none), undefined);
  assert.equal(pickedProduct({ product: { ...item, _status: "draft" } }, "en", none), undefined);
});

test("the product and section switches both control movie visibility", () => {
  const row = { product: item, showFilm: true };
  assert.equal(pickedProduct(row, "tr", none)?.film?.landscape, item.promoFilm && typeof item.promoFilm === "object" && item.promoFilm.url);
  assert.equal(pickedProduct({ ...row, showFilm: false }, "tr", none)?.film, undefined);
  assert.equal(pickedProduct({ ...row, product: { ...item, showProductFilm: false } }, "tr", none)?.film, undefined);
  assert.equal(pickedProduct(row, "tr", new Set(["8"]))?.film, undefined);
});

test("private overrides fall back to public media without exposing the protected URL", () => {
  const row = { product: item, title: "  Detail  ", image: { ...image, id: 10, url: "/private" } };
  const model = pickedProduct(row, "tr", new Set(["10"]));
  assert.equal(model?.title, "Detail");
  assert.equal(model?.image, image.url);
  assert.equal(pickedProduct(row, "tr", new Set(["7","10"]))?.image, undefined);
});

test("only local routes can be used as showcase links, preserving category filters", () => {
  assert.equal(internalLink("/products?category=punches", "en"), "/en/products?category=punches");
  assert.equal(internalLink("/quote-cart", "tr"), "/tr/quote-cart");
  for (const unsafe of ["//outside", "javascript:void(0)", "/\\outside", "https://external", ""]) {
    assert.equal(internalLink(unsafe, "en"), undefined);
  }
});
