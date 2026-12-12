import { cache } from "react";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import type { Media } from "@/payload-types";
import type { SiteLocale } from "@/lib/i18n/config";
import { shareImage } from "@/lib/i18n/metadata";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { publicPhoto } from "./product-media";

// Only read the published cover fields, never the homepage's linked products
// and their galleries. Layout and page metadata share this per-request query.
const homeCover = cache(async (locale: SiteLocale) => {
  const payload = await getPayload({ config: configPromise });
  const [{ docs: [home] }, { ids }] = await Promise.all([
    payload.find({
      collection: "pages", locale, fallbackLocale: false, draft: false, depth: 1, limit: 1,
      where: { slug: { equals: "home" }, _status: { equals: "published" } },
      select: {
        meta: { image: true },
        layout: {
          productScene: { image: true },
          hero: { backgroundImage: true, mobileBackgroundImage: true },
          heroSlider: { slides: { image: true } },
        },
      },
      populate: { media: { filename: true, url: true, mimeType: true, alt: true } },
    }),
    getProtectedMediaSnapshot(payload),
  ]);
  const cover = publicPhoto(home?.meta?.image, ids);
  if (cover) return cover.url;
  for (const block of home?.layout ?? []) {
    const sources = block.blockType === "productScene" ? [block.image]
      : block.blockType === "hero" ? [block.backgroundImage, block.mobileBackgroundImage]
      : block.blockType === "heroSlider" ? block.slides?.map(slide => slide.image) : [];
    for (const source of sources ?? []) {
      const photo = publicPhoto(source, ids);
      if (photo) return photo.url;
    }
  }
  return shareImage();
});

export async function cmsShareImage(locale: SiteLocale, ...sources: (Media | number | null | undefined)[]) {
  if (sources.length) {
    const { ids } = await getProtectedMediaSnapshot(await getPayload({ config: configPromise }));
    for (const source of sources) {
      const photo = publicPhoto(source, ids);
      if (photo) return photo.url;
    }
  }
  return homeCover(locale);
}
