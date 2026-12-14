import type { CatalogVariant } from "@/types/product-presentation";
import { certificateGroup, certificateGroups, contactCode } from "./inquiry";
import { getCanonicalCategorySlug } from "@/lib/i18n/routing";

export function codeKey(code?: string | null) {
  // Preserve separators and leading zeros. XS and XSS are distinct models.
  return code?.trim().replace(/\s+/g, " ").toUpperCase() || "";
}

export function codeMatches<T extends CatalogVariant>(rows: T[], query: string) {
  const key = codeKey(query);
  return key ? rows.filter(r => r.isActive !== false && codeKey(r.sku) === key) : [];
}

// Catalog cards can expand a complete code segment to a single model.
// Deep links and quote edits must always resolve the full SKU.
export function cardCodeMatches<T extends CatalogVariant>(rows: T[], query: string) {
  const exact = codeMatches(rows, query);
  const key = codeKey(query);
  if (exact.length || key.length < 5 || !key.includes("-") || !/\d$/.test(key)) return exact;
  const candidates = rows.filter(row => {
    const code = codeKey(row.sku);
    return row.isActive !== false && (code.startsWith(key + "-") || code.startsWith(key + " "));
  });
  return candidates.length === 1 ? candidates : [];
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

export function catalogSelection(product: { sku?: string | null; variants?: CatalogVariant[] | null }, query: string) {
  const variants = product.variants ?? [];
  const matches = codeKey(product.sku) === codeKey(query)
    ? codeMatches(variants, query) : cardCodeMatches(variants, query);
  const matched = matches.length === 1 ? matches[0] : undefined;
  const params = matched ? selectionParams(matched, variants) : new URLSearchParams();
  if (matches.length > 1 && matches[0].sku) {
    params.set("sku", matches[0].sku);
    params.set("tab", "variants");
  }
  return { matches, matched, params };
}

export function withParams(path: string, params: URLSearchParams) {
  return params.size ? path + "?" + params : path;
}

// Build from the selected row alone. A cart edit ID or open tab is local UI state.
export function shareSelection(path: string, selected: CatalogVariant | undefined, rows: CatalogVariant[]) {
  return selected && selected.isActive !== false ? withParams(path, selectionParams(selected, rows)) : path;
}

// Only public catalog state can move between locales. Never forward arbitrary parameters.
export function localizedCatalogHref(path: string, params: URLSearchParams) {
  if (/^\/(?:en|tr|pt-br|es)\/contact$/.test(path)) {
    const next = new URLSearchParams();
    if (params.get("topic") === "technical") next.set("topic", "technical");
    const code = contactCode(params.get("sku"));
    if (code) next.set("sku", code);
    return withParams(path, next) + (next.size ? "#contact-form" : "");
  }
  if (/^\/(?:en|tr|pt-br|es)\/certificates$/.test(path)) {
    const index = certificateGroup(params.get("group"));
    return index ? path + "?group=" + certificateGroups[index] : path;
  }
  const catalog = /^\/(?:en|tr|pt-br|es)\/products$/.test(path);
  if (!catalog && !/^\/(?:en|tr|pt-br|es)\/products\/[^/]+$/.test(path)) return path;
  const keep = catalog ? ["q", "category", "page"] : ["sku", "variant", "tab", "edit"];
  const next = new URLSearchParams();
  for (const key of keep) {
    const val = params.get(key);
    if (val) next.set(key, key === "category" ? getCanonicalCategorySlug(val) : val);
  }
  return withParams(path, next);
}

export function dimensionLabel(name: string, values: string[]) {
  return /^(çap|uzunluk|uç uzunluğu|diameter|length|tip length)$/i.test(name.trim()) &&
    values.length > 0 && values.every(v => /^\d+([.,]\d+)?$/.test(v.trim())) ? " (mm)" : "";
}

export function catalogText(value: string) {
  return value.toLocaleLowerCase("tr").replaceAll("ı", "i").normalize("NFD").replace(/\p{M}/gu, "").replace(/(\d),(?=\d)/g, "$1.");
}
