import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { shareImage } from "../../src/lib/i18n/metadata";

test("sharing respects the CMS selection before falling back to the product or article photo", () => {
  const photo = { url: "/photos/item.jpg" };
  assert.equal(shareImage({ url: "/social/cover.jpg" }, photo), "/social/cover.jpg");
  assert.equal(shareImage(42, null, { url: " " }, photo), photo.url);
});

test("the default share image exists in the deployed public directory", () => {
  const fallback = shareImage(undefined, null);
  assert.match(fallback, /^\//);
  assert.ok(existsSync("public" + fallback));
});
