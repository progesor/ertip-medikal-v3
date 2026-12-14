import type { SiteLocale } from "@/lib/i18n/config";
import { getPagePath } from "@/lib/i18n/routing";

export const certificateGroups = ["all", "products", "quality", "company", "distribution"] as const;

export function contactCode(value?: string | null) {
  const code = value?.trim() ?? "";
  return code.length <= 80 && /^[\p{L}\p{M}\p{N} ._+(),°/–-]+$/u.test(code) ? code : "";
}

export function contactHref(locale: SiteLocale, sku?: string | null) {
  const params = new URLSearchParams({ topic: "technical" });
  const code = contactCode(sku);
  if (code) params.set("sku", code);
  return getPagePath(locale, "contact") + "?" + params + "#contact-form";
}

export function technicalDepartment(topics: string[]) {
  const index = topics.findIndex(label => /teknik|technical|technik|support|t[ée]cnic[oa]|suporte|soporte/i.test(label));
  return index >= 0 ? index : 0;
}

export function certificateGroup(value: string | null) {
  return Math.max(0, certificateGroups.findIndex(group => group === value));
}
