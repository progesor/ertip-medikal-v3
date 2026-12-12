import type { CatalogVariant } from "@/types/product-presentation";
import { getCanonicalCategorySlug } from "@/lib/i18n/routing";

export function codeKey(code?: string | null) {
  // Preserve separators and leading zeros. XS and XSS are distinct models.
  return code?.trim().replace(/\s+/g, " ").toUpperCase() || "";
}

export function codeMatches<T extends CatalogVariant>(rows: T[], query: string) {
  const key = codeKey(query);
  return key ? rows.filter(r => r.isActive !== false && codeKey(r.sku) === key) : [];
}

export function resolveVariant<T extends CatalogVariant>(rows: T[], sku: string, id: string) {
  const matches = sku ? codeMatches(rows, sku) : rows.filter(r => r.isActive !== false);
  if (id) return matches.find(r => r.id === id);
  return sku && matches.length === 1 ? matches[0] : undefined;
}

export function selectionParams(row: CatalogVariant, rows?: CatalogVariant[]) {
  const params = new URLSearchParams();
  if (row.sku) params.set("sku", row.sku);
  if (row.id && (!row.sku || !rows || codeMatches(rows, row.sku).length !== 1)) {
    params.set("variant", row.id);
  }
  return params;
}

export function withParams(path: string, params: URLSearchParams) {
  return params.size ? path + "?" + params : path;
}

// Only public catalog state can move between locales. Never forward arbitrary parameters.
export function localizedCatalogHref(path: string, params: URLSearchParams) {
  const catalog = /^\/(?:en|tr)\/products$/.test(path);
  if (!catalog && !/^\/(?:en|tr)\/products\/[^/]+$/.test(path)) return path;
  const keep = catalog ? ["q", "category", "page", "feature", "value"] : ["sku", "variant", "tab", "edit"];
  const next = new URLSearchParams();
  for (const key of keep) {
    const values = key === "feature" || key === "value" ? params.getAll(key) : [params.get(key)];
    for (const val of values) if (val) next.append(key, key === "category" ? getCanonicalCategorySlug(val) : val);
  }
  return withParams(path, next);
}

export function appendFilters(params: URLSearchParams, filters: Map<string, string>) {
  filters.forEach((value, feature) => {
    params.append("feature", feature);
    params.append("value", value);
  });
  return params;
}

export function filterRows(
  rows: { productId: number; id?: string | null; selection: Record<string,string> }[],
  requested: Map<string,string>,
) {
  const options = new Map<string, Set<string>>();
  for (const row of rows) for (const [name,value] of Object.entries(row.selection)) {
    if (!options.has(name)) options.set(name, new Set());
    options.get(name)!.add(value);
  }
  const filters = new Map([...requested].filter(([name,value]) => options.get(name)?.has(value)));
  const match = new Map<number,string | undefined>();
  const choices = new Map<string,Set<string>>();
  for (const {productId,id,selection} of rows) {
    const conflicts = [...filters].filter(([name,value]) => selection[name] !== value);
    if (!conflicts.length && !match.has(productId)) match.set(productId,id ?? undefined);
    for (const [name,value] of Object.entries(selection)) {
      if (conflicts.some(([other]) => other !== name)) continue;
      if (!choices.has(name)) choices.set(name,new Set());
      choices.get(name)!.add(value);
    }
  }
  return { filters, match, options, choices };
}

export function dimensionLabel(name: string, values: string[]) {
  return /^(çap|uzunluk|uç uzunluğu|diameter|length|tip length)$/i.test(name.trim()) &&
    values.length > 0 && values.every(v => /^\d+([.,]\d+)?$/.test(v.trim())) ? " (mm)" : "";
}

export function catalogText(value: string) {
  return value.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "").replace(/(\d),(?=\d)/g, "$1.");
}
