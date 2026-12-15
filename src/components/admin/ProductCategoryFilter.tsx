import { permitted } from "@/access/permissions";
import { categoryOptions } from "@/lib/catalog/category-order";
import { isSiteLocale } from "@/lib/i18n/config";
import type { BeforeListTableServerProps } from "payload";
import { ProductCategorySelect } from "./ProductCategorySelect";

export async function ProductCategoryFilter({
  payload,
  locale,
  user,
}: BeforeListTableServerProps) {
  const context = { payload, user };
  if (!(await permitted(context, "categories"))) return null;
  const canSort =
    (await permitted(context, "categories", "update")) &&
    (await permitted(context, "products", "update")) &&
    (await permitted(context, "products"));
  const { docs } = await payload.find({
    collection: "categories",
    locale: locale?.code && isSiteLocale(locale.code) ? locale.code : "tr",
    depth: 0,
    pagination: false,
    overrideAccess: false,
    user,
    select: { title: true, parent: true },
  });

  return (
    <ProductCategorySelect options={categoryOptions(docs)} canSort={canSort} />
  );
}
