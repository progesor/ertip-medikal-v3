import type { MigrateUpArgs } from "@payloadcms/db-postgres";
import { categoryScope } from "../lib/catalog/category-pages";
import { orderedIds } from "../lib/catalog/category-order";

// The public catalog on staging before the global merchandising trial.
// Seed each group once. Subsequent edits belong exclusively to the CMS.
const original = [
  4, 5, 6, 7, 8, 47, 3, 48, 56, 119, 168, 49, 53, 55, 123, 125, 13, 14, 15, 16,
  17, 18, 9, 10, 11, 12, 50, 51, 57, 58, 59, 170, 63, 52, 72, 64, 68, 73, 65,
  69, 74, 66, 70, 75, 67, 71, 76, 79, 80, 81, 82, 87, 89, 90, 88, 146, 19, 20,
  124, 169, 23, 24, 25, 27, 26, 94, 95, 96, 97, 98, 99, 116, 103, 115, 105, 100,
  101, 102, 104, 106, 107, 108, 109, 110, 111, 112, 113, 114, 39, 28, 30, 32,
  34, 35, 37, 38, 41, 42, 141, 142, 145, 143, 144, 151, 152, 153, 147, 148, 149,
  150, 154, 156, 161, 166, 155, 159, 117, 118, 163, 165, 127, 129, 130, 131,
  134,
];

export async function up({ payload, req }: MigrateUpArgs) {
  const opts = { req, locale: "tr", pagination: false, depth: 0 } as const;
  const { docs: products } = await payload.find({
    ...opts,
    collection: "products",
    where: { _status: { equals: "published" } },
    select: { category: true, slug: true },
  });
  // Do not apply an Ertıp-specific data snapshot to a fresh or unrelated installation.
  if (
    !products.some(
      (p) =>
        p.id === 94 &&
        p.slug === "comfort-vip-hair-transplant-and-aesthetic-treatment-chair",
    )
  )
    return;
  const { docs: categories } = await payload.find({
    ...opts,
    collection: "categories",
    select: { parent: true },
  });
  for (const category of categories) {
    const scope = new Set(categoryScope(categories, category));
    const members = products
      .filter((p) =>
        p.category?.some((c) => scope.has(typeof c === "number" ? c : c.id)),
      )
      .map((p) => p.id);
    if (!members.length) continue;
    await payload.update({
      req,
      locale: "tr",
      collection: "categories",
      id: category.id,
      depth: 0,
      data: {
        manualProductOrder: orderedIds(members, original),
        productSortMode: "manual",
      },
    });
  }
}
export async function down() {
  // Keep editor-owned sequences. The earlier storefront simply ignores them.
}
