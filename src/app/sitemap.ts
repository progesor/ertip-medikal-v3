import type { MetadataRoute } from "next";
import { getPayload } from "payload";
import config from "@payload-config";
import {
  categoryPath,
  publishedCategories,
} from "@/lib/catalog/category-pages";
import { publicPhoto } from "@/lib/catalog/product-media";
import type { Media } from "@/payload-types";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { serverEnv } from "@/lib/config/env";
import { siteLocales } from "@/lib/i18n/config";
import {
  getHomePath,
  getNewsPath,
  getPagePath,
  getProductsPath,
} from "@/lib/i18n/routing";

export const dynamic = "force-dynamic";

type Cover = {
  mainImage?: Media | number | null;
  image?: Media | number | null;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const payload = await getPayload({ config });
  const { ids } = await getProtectedMediaSnapshot(payload);
  const entries = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const locale of siteLocales) {
    for (const path of [
      getHomePath(locale),
      getProductsPath(locale),
      getNewsPath(locale),
    ]) {
      const url = new URL(path, serverEnv.publicSiteUrl).href;
      entries.set(url, { url });
    }
    for (const collection of ["pages", "news", "products"] as const) {
      const pathFor = {
        pages: getPagePath,
        news: getNewsPath,
        products: getProductsPath,
      }[collection];
      const { docs } = await payload.find({
        collection,
        locale,
        fallbackLocale: false,
        depth: 1,
        pagination: false,
        select: {
          slug: true,
          updatedAt: true,
          ...(collection === "products"
            ? { category: true, mainImage: true }
            : {}),
          ...(collection === "news" ? { image: true } : {}),
        },
        populate: {
          categories: { slug: true },
          media: { filename: true, url: true, mimeType: true, alt: true },
        },
        where: { _status: { equals: "published" }, slug: { exists: true } },
      });
      if (collection === "products") {
        const result = await payload.find({
          collection: "categories",
          locale,
          fallbackLocale: false,
          depth: 0,
          pagination: false,
          select: { slug: true, parent: true, updatedAt: true },
          where: { slug: { exists: true } },
        });
        const members = docs.flatMap((row) =>
          "category" in row && Array.isArray(row.category) && row.slug
            ? [{ category: row.category }]
            : [],
        );
        for (const row of publishedCategories(result.docs, members)) {
          if (!row.slug) continue;
          const url = new URL(
            categoryPath(locale, row.slug),
            serverEnv.publicSiteUrl,
          ).href;
          entries.set(url, { url, lastModified: row.updatedAt });
        }
      }
      for (const doc of docs) {
        if (
          !doc.slug ||
          (collection === "pages" && doc.slug.toLowerCase() === "test")
        )
          continue;
        const url = new URL(pathFor(locale, doc.slug), serverEnv.publicSiteUrl)
          .href;
        // Payload's generic result keeps only common fields across these three collections.
        const { mainImage, image: articleImage } = doc as Cover;
        const image = publicPhoto(mainImage ?? articleImage, ids);
        entries.set(url, {
          url,
          lastModified: doc.updatedAt,
          ...(image
            ? { images: [new URL(image.url, serverEnv.publicSiteUrl).href] }
            : {}),
        });
      }
    }
  }
  return [...entries.values()];
}
