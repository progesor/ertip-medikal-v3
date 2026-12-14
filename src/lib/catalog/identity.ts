import { storefrontText } from "@/lib/i18n/storefrontText";
import type { Product } from "@/payload-types";

export function catalogIdentity(
  product: Pick<Product, "sku" | "skuPrefix" | "skuSuffix" | "variants">,
  locale: import("@/lib/i18n/config").SiteLocale,
) {
  const label = storefrontText(locale, "Ürün kodu", "Product code");
  if (product.sku?.trim()) return { sku: product.sku.trim(), skuLabel: label };
  const codes = [
    ...new Set(
      (product.variants || [])
        .filter((v) => v.isActive !== false)
        .map((v) => v.sku?.trim())
        .filter((v): v is string => !!v),
    ),
  ];
  // Preserve the complete first active SKU. Do not invent a main code from a prefix.
  return {
    sku: codes[0] || "",
    skuLabel: storefrontText(locale, "Örnek varyant kodu", "Example variant code"),
  };
}
