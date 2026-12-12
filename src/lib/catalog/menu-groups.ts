import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import type { SiteLocale } from "@/lib/i18n/config";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { categoryPath } from "./category-pages";
import { publicPhoto } from "./product-media";

// One request-scoped list for header, mobile menu and footer.
export const getMenuGroups = cache(async (locale: SiteLocale) => {
  const payload = await getPayload({ config });
  const [menuCategories, protectedMedia] = await Promise.all([
    payload.find({
      collection: "categories", locale, fallbackLocale: false, depth: 1, pagination: false,
      where: { menuOrder: { greater_than: 0 }, slug: { exists: true } }, sort: ["menuOrder", "displayOrder", "id"],
      select: { title: true, slug: true, image: true, menuLabel: true, menuCaption: true },
    }),
    getProtectedMediaSnapshot(payload),
  ]);
  return menuCategories.docs.flatMap(row => {
    const label = row.menuLabel?.trim() || row.title;
    if (!row.slug || !label) return [];
    const image = publicPhoto(row.image, protectedMedia.ids)?.url;
    return [{ label, detail: row.menuCaption?.trim() || "", href: categoryPath(locale, row.slug), image }];
  });
});
