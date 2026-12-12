import assert from "node:assert/strict";
import test from "node:test";
import { showGalleryOnRight } from "../../src/lib/catalog/gallery-layout";

test("automatic layout uses the side for at least three available views", () => {
  for (const preference of ["auto", null, undefined] as const) {
    for (const count of [0, 1, 2, 3, 4, 9]) {
      assert.equal(showGalleryOnRight(preference, count), count >= 3);
    }
  }
});

test("product preferences override automatic placement without reserving an empty column", () => {
  for (const count of [0, 1, 2, 3, 4, 9]) {
    assert.equal(showGalleryOnRight("right", count), count >= 2);
    assert.equal(showGalleryOnRight("bottom", count), false);
  }
});
