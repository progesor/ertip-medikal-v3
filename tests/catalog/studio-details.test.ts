import assert from "node:assert/strict";
import test from "node:test";
import { productMedia } from "../../src/lib/catalog/product-media";

const mainImage = { id: 1, url: "/api/media/file/main.webp", mimeType: "image/webp", alt: "Main" };
const image = { ...mainImage, id: 2, url: "/api/media/file/detail.webp", alt: "Detail", createdAt: "", updatedAt: "" };
const studioDetails = [{ label: "Panel", image }, { label: " Lens ", focusX: 0, focusY: 71, zoom: 2.5 }];

test("studio is opt-in, keeps CMS order and accepts standalone as well as focused views", () => {
  assert.deepEqual(productMedia({ mainImage, studioDetails }).studioGallery, []);
  const product = { showStudioDetails: true, mainImage, studioDetails };
  const views = productMedia(product).studioGallery;
  assert.deepEqual(views, [
    { label: "Panel", alt: "Panel", url: image.url },
    { label: "Lens", alt: "Lens", url: mainImage.url, focus: { origin: "0% 71%", zoom: 2.5 } },
  ]);
  assert.deepEqual(productMedia({ ...product, showStudioDetails: false }).studioGallery, []);
  assert.deepEqual(productMedia({ ...product, studioDetails: [] }).studioGallery, []);
});

test("do not substitute a main photo for protected or unresolved studio uploads", () => {
  const result = productMedia({
    showStudioDetails: true, mainImage, studioDetails: [
      {}, { label: "empty" }, { image: 999, zoom: 2 }, { image, zoom: 2 },
      { focusX: -50, focusY: 108, zoom: 9 }, { zoom: 1.25 },
    ],
  }, new Set(["2"]));
  assert.deepEqual(result.studioGallery.map(item => item.focus), [
    { origin: "0% 100%", zoom: 5 }, { origin: "50% 50%", zoom: 1.25 },
  ]);
});
