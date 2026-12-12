import { getPayload } from "payload";
import configPromise from "@payload-config";
import { getProductsPath } from "@/lib/i18n/routing";
import type { SiteLocale } from "@/lib/i18n/config";
import { catalogSelection, withParams } from "@/lib/catalog/selection";
import { searchProducts } from "@/lib/catalog/quick-search";
import { studioImages } from "@/lib/catalog/showroom";
import { optionGalleryIndex } from "@/lib/catalog/option-galleries";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";

async function readProducts(locale: SiteLocale) {
  const payload = await getPayload({ config: configPromise });
  // Use the storefront's server-side Local API. Keep the public response an
  // explicit projection of published products, independent of caller input.
  const { docs } = await payload.find({
    collection: "products", depth: 0, locale, fallbackLocale: false,
    pagination: false, draft: false,
    where: { _status: { equals: "published" }, slug: { exists: true } },
    select: {
      title: true, slug: true, sku: true, attributes: true, useOptionGalleries: true,
      variants: { sku: true, title: true, combinationKey: true, isActive: true },
    },
  });
  return docs.filter((p): p is typeof p & { slug: string } => Boolean(p.slug && p.title));
}

// At most one short-lived public index per locale, shared between concurrent keystrokes.
const index = new Map<SiteLocale, { expires: number; data: ReturnType<typeof readProducts> }>();
function products(locale: SiteLocale) {
  const hit = index.get(locale);
  if (hit && hit.expires > Date.now()) return hit.data;
  const data = readProducts(locale).catch(error => {
    if (index.get(locale)?.data === data) index.delete(locale);
    throw error;
  });
  index.set(locale, { data, expires: Date.now() + 30_000 });
  return data;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const locale = params.get("locale");
  const q = params.get("q")?.trim() ?? "";
  if ((locale !== "tr" && locale !== "en") || q.length < 2 || q.length > 80) {
    return Response.json([], { status: 400 });
  }
  const found = searchProducts(await products(locale), q).slice(0, 5);
  const suggestions = await Promise.all(found.map(async product => {
    const { slug, title } = product;
    const { matched, matches, params } = catalogSelection(product, q);
    let option: string | undefined;
    if (matched && product.useOptionGalleries) {
      const payload = await getPayload({ config: configPromise });
      const [data, { ids }] = await Promise.all([
        payload.findByID({
          collection: "products", id: product.id, depth: 1, locale, draft: false, fallbackLocale: false,
          disableErrors: true,
          select: { _status: true, attributes: true, useOptionGalleries: true,
            galleryAttribute: true, galleryAttribute2: true, optionGalleries: true },
        }),
        getProtectedMediaSnapshot(payload),
      ]);
      if (data?._status === "published") option = optionGalleryIndex(data, ids)?.(matched)?.images[0]?.url;
    }
    const image = option ?? (await studioImages(slug, title))[0]?.url ?? null;
    return { title, image, href: withParams(getProductsPath(locale, slug), params),
      sku: matches[0]?.sku ?? product.sku ?? null };
  }));
  return Response.json(suggestions, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
