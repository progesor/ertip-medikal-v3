import type { SiteLocale } from "@/lib/i18n/config";
import { getProductsPath } from "@/lib/i18n/routing";

type Node = { id: number; parent?: number | { id: number } | null };
type Member = { category?: (number | { id: number })[] | null };

// A product can be assigned to the whole family as well as its more specific group.
// Preserve the editor's order among independent groups.
export function breadcrumbCategory<T extends Node & { title: string; slug?: string | null }>(
  categories?: (T | number)[] | null,
) {
  const available = categories?.filter((c): c is T =>
    typeof c === "object" && Boolean(c?.slug?.trim() && c.title?.trim()),
  ) ?? [];
  const parents = new Set(available.map(c => typeof c.parent === "number" ? c.parent : c.parent?.id));
  return available.find(c => !parents.has(c.id)) ?? available[0];
}

export function categoryPath(locale: SiteLocale, slug?: string, page = 1) {
  const params = new URLSearchParams();
  if (slug) params.set("category", slug);
  if (Number.isSafeInteger(page) && page > 1) params.set("page", String(page));
  return getProductsPath(locale) + (params.size ? "?" + params : "");
}

// Include each parent once, even when assigned alongside its children.
export function publishedCategories<T extends Node>(rows: T[], products: Member[]) {
  const parents = new Map(rows.map(row => [row.id, typeof row.parent === "number" ? row.parent : row.parent?.id]));
  const used = new Set<number>();
  for (const product of products) {
    for (const relation of product.category ?? []) {
      let id: number | undefined = typeof relation === "number" ? relation : relation.id;
      while (id && !used.has(id)) {
        used.add(id);
        id = parents.get(id);
      }
    }
  }
  return rows.filter(row => used.has(row.id));
}

export function categoryScope(rows: Node[], active?: Node) {
  if (!active) return [];
  const ids = new Set([active.id]);
  for (const current of ids) {
    for (const row of rows) {
      const parent = typeof row.parent === "number" ? row.parent : row.parent?.id;
      if (parent === current) ids.add(row.id);
    }
  }
  return [...ids];
}

export function categoryIntro(text?: string | null) {
  const content = text?.trim() || "";
  if (content.length <= 150) return { lead: content, rest: "" };
  const end = content.search(/[.!?](?=\s)|\n/);
  const breakAt = end >= 0 && end < 150 ? end + 1 : content.lastIndexOf(" ", 145);
  if (breakAt < 1) return { lead: "", rest: content };
  return { lead: content.slice(0, breakAt).trim(), rest: content.slice(breakAt).trim() };
}
