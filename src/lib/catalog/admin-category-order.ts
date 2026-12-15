import type { findOperation, PayloadRequest } from "payload";
import { permitted } from "@/access/permissions";
import {
  arrange,
  categoryFilterIds,
  orderedIds,
  orderPage,
} from "./category-order";

type FindArgs = Parameters<typeof findOperation>[0];
// Scope pagination to this exact list query, even if the same request also
// loads relationships, list drawers or another collection.
const pages = new WeakMap<object, ReturnType<typeof orderPage>>();

export async function prepareCategoryList(args: FindArgs, req: PayloadRequest) {
  if (
    !args.includeLockStatus ||
    !args.draft ||
    args.pagination === false ||
    (args.sort && args.sort !== "_order" && args.sort !== "-_order")
  )
    return;
  const [category] = categoryFilterIds(args.where);
  if (!category || !(await permitted(req, "categories"))) return;
  const options = {
    depth: 0,
    pagination: false,
    overrideAccess: false,
    req,
  } as const;
  const {
    docs: [record],
  } = await req.payload.find({
    ...options,
    collection: "categories",
    where: { id: { equals: category } },
    select: { manualProductOrder: true },
  });
  if (!record) return;
  const { docs } = await req.payload.find({
    ...options,
    collection: "products",
    draft: true,
    where: args.where,
    sort: "id",
    select: { sku: true },
  });
  const ids = orderedIds(
    docs.map((row) => row.id),
    record.manualProductOrder,
  );
  if (args.sort === "-_order") ids.reverse();
  const page = orderPage(ids, Math.max(1, args.page || 1), args.limit || 20);
  pages.set(args, page);
  args.where = {
    and: [args.where || {}, { id: { in: page.ids.length ? page.ids : [-1] } }],
  };
  args.page = 1;
  args.limit = page.info.limit;
}

export function finishCategoryList<T extends { id: number }>(
  args: object,
  result: { docs: T[] },
) {
  const page = pages.get(args);
  if (!page) return;
  pages.delete(args);
  Object.assign(result, page.info, { docs: arrange(result.docs, page.ids) });
}
