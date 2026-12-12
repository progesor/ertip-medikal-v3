import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { studioDetails } from "../../src/lib/catalog/studio-details";
import showroom from "../../src/lib/catalog/showroom.json";

test("studio views reference the reviewed frames with distinct, localized focal points", async () => {
  let products = 0;
  let total = 0;
  for (const [slug, [file]] of Object.entries(showroom.products)) {
    const source = { url: "/showroom/" + file, alt: slug };
    const views = studioDetails(source, "tr");
    if (!views.length) continue;
    products++;
    total += views.length;
    const { width, height } = await sharp("public" + source.url).metadata();
    assert.deepEqual([width, height], [1536, 1024], slug);
    const en = studioDetails(source, "en");
    assert.equal(views.length, en.length);
    assert.equal(new Set(views.map(v => v.focus?.origin)).size, views.length);
    for (const [i, view] of views.entries()) {
      assert.equal(view.url, source.url);
      assert.equal(en[i].url, view.url);
      assert.ok(view.focus?.label);
      assert.ok(en[i].focus?.label);
      assert.notEqual(en[i].focus?.label, view.focus.label);
      assert.equal(view.alt, slug + " · " + view.focus.label);
      assert.equal(en[i].focus?.origin, view.focus.origin);
      assert.match(view.focus.origin, /^(100|\d{1,2})% (100|\d{1,2})%$/);
      assert.ok(view.focus.zoom > 1 && view.focus.zoom <= 2.5);
      assert.deepEqual(studioDetails(view, "tr"), []);
    }
  }
  assert.deepEqual([products, total], [17, 33]);
});

test("replacement photos, same filenames on a different host, and CMS variants keep their own framing", () => {
  for (const url of [
    "/showroom/ertip-studio-motor-6-main-v2.webp",
    "/media/ertip-studio-motor-6-main-v1.webp",
    "https://example.com/showroom/ertip-studio-motor-6-main-v1.webp",
    "/showroom/chairs/comfort-macro.webp",
  ]) {
    assert.deepEqual(studioDetails({ url }, "en"), []);
  }
});
