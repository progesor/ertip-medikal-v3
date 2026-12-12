import test from "node:test";
import assert from "node:assert/strict";
import { gallerySwipe } from "../../src/lib/catalog/gallery-swipe";

test("swiping left advances and swiping right returns to the previous photo", () => {
  assert.equal(gallerySwipe(-88, 9), 1);
  assert.equal(gallerySwipe(72, -22), -1);
});

test("small taps, vertical drags and diagonal page scrolling do not change photos", () => {
  for (const [dx, dy] of [[0, 0], [15, -3], [-42, 0], [50, 100], [-73, 66]]) {
    assert.equal(gallerySwipe(dx, dy), 0);
  }
});
