import assert from "node:assert/strict";
import test from "node:test";
import { gallerySizes, stageSizes } from "../../src/lib/imageOptimization/display";
import { mediaBytesChanged, normalizeImageOptimizationSettings, selectImageOptimizationProfile } from "../../src/lib/imageOptimization/config";
import loader from "../../src/lib/imageOptimization/loader";

test("photo sizes match the two gallery layouts, magnification, fullscreen and the compact product module", () => {
  assert.match(gallerySizes("main", false), /596px$/);
  assert.match(gallerySizes("main", true), /467.2px$/);
  assert.match(gallerySizes("main", true, 2.5), /1168px$/);
  assert.match(gallerySizes("thumbnail", true), /116.8px$/);
  assert.match(gallerySizes("thumbnail", false), /96px$/);
  assert.match(gallerySizes("thumbnail", true, 2.5), /292px$/);
  assert.equal(gallerySizes("strip", true, 2.5), "160px");
  assert.equal(gallerySizes("fullscreen", false, 1.8), "min(180vw, 180vh)");
  assert.match(stageSizes(3, true), /32vw.*398px/);
  assert.match(stageSizes(4, false), /610px$/);
});

test("new gallery and phone guide requests use CMS quality and the smallest sufficient configured width", () => {
  const settings = normalizeImageOptimizationSettings({
    profiles: { card: { width: 768 }, content: { width: 1440 } },
  });
  for (const [width, expected] of [[128,"thumbnail"],[768,"card"],[900,"content"],[1440,"content"],[1536,"fullscreen"]] as const) {
    const src = "/api/media/file/phone-guide.webp";
    const url = new URL(loader({ src, width }), "https://example.org");
    assert.equal(url.pathname, "/api/image-delivery");
    assert.equal(url.searchParams.get("src"), src);
    assert.equal(selectImageOptimizationProfile(Number(url.searchParams.get("w")), settings), expected);
  }
  const phone = loader({ width: 320, src: "/api/media/file/diagram.webp", minimum: "card" });
  assert.match(phone, /min=card/);
  assert.equal(selectImageOptimizationProfile(320, settings, "card"), "card");
  assert.equal(selectImageOptimizationProfile(1280, settings, "card"), "content");
  const custom = normalizeImageOptimizationSettings({ profiles: { card: { width: 1050 }, content: { width: 950 } } });
  assert.equal(selectImageOptimizationProfile(900, custom), "content");
  assert.equal(selectImageOptimizationProfile(1024, custom), "card");
});

test("preserve derivatives on translations and invalidate new bytes even with identical dimensions", () => {
  const file = { filename: "photo.webp", width: 1200, height: 800, filesize: 40567, alt: "A" };
  const translated = { ...file, alt: "B" };
  assert.equal(mediaBytesChanged(file, translated, false), false);
  assert.equal(mediaBytesChanged(file, file, true), true);
  assert.equal(mediaBytesChanged(file, { ...file, filename: "new.webp" }, false), true);
  assert.equal(mediaBytesChanged(file, { ...file, width: 900 }, false), true);
});
