import type { Where } from "payload";
import { categoryScope } from "./category-pages";

type Link = number | { id: number };
type CategoryNode = { id: number; parent?: Link | null; title?: string | null };
const idOf = (item: Link) => (typeof item === "number" ? item : item.id);

export function categoryOptions(rows: CategoryNode[]) {
  const seen = new Set<number>();
  const options: { label: string; ids: number[] }[] = [];
  function add(row: CategoryNode, prefix = "") {
    if (seen.has(row.id)) return;
    seen.add(row.id);
    const label = prefix + (row.title || "Kategori " + row.id);
    options.push({ label, ids: categoryScope(rows, row) });
    for (const child of rows)
      if (child.parent && idOf(child.parent) === row.id)
        add(child, label + " / ");
  }
  for (const row of rows) if (!row.parent) add(row);
  for (const row of rows) add(row);
  return options;
}

// The quick filter lists the selected parent first, followed by descendants.
// Other column filters can wrap it inside Payload's AND clause.
export function categoryFilterIds(where?: Where): number[] {
  const filter = where?.category;
  if (filter && "in" in filter) {
    const ids = String(filter.in).split(",").map(Number);
    if (ids.every((id) => Number.isSafeInteger(id) && id > 0)) return ids;
  }
  for (const child of where?.and || []) {
    const ids = categoryFilterIds(child);
    if (ids.length) return ids;
  }
  return [];
}

// A product may occur in several branches. Only actual members can be
// displayed. Unranked members come last, independent of the global _order.
export function orderedIds(members: number[], saved?: readonly Link[] | null) {
  const remaining = new Set(members);
  const result: number[] = [];
  for (const entry of saved ?? []) {
    const id = idOf(entry);
    if (remaining.delete(id)) result.push(id);
  }
  return result.concat([...remaining].sort((a, b) => a - b));
}

export function arrange<T extends { id: number }>(
  items: T[],
  ids: number[],
): T[] {
  const byId = new Map(items.map((item) => [item.id, item]));
  return ids.flatMap((id) => {
    const item = byId.get(id);
    return item ? [item] : [];
  });
}

export function orderPage(ids: number[], page: number, limit: number) {
  const totalDocs = ids.length;
  const totalPages = Math.max(1, Math.ceil(totalDocs / limit));
  const offset = (page - 1) * limit;
  return {
    ids: ids.slice(offset, offset + limit),
    info: {
      page,
      limit,
      totalDocs,
      totalPages,
      pagingCounter: offset + 1,
      hasPrevPage: page > 1,
      hasNextPage: page < totalPages,
      prevPage: page > 1 ? page - 1 : null,
      nextPage: page < totalPages ? page + 1 : null,
    },
  };
}

export function validReorder(order: number[], current: number[]) {
  const allowed = new Set(current);
  return (
    order.length === current.length && order.every((id) => allowed.delete(id))
  );
}
