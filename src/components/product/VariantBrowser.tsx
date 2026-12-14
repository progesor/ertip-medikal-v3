"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useState } from "react";
import { Check, Search } from "lucide-react";
import { useSiteLocale, useUiDictionary } from "@/providers/SiteLocaleProvider";
import { catalogLabel } from "@/lib/i18n/catalogLabels";
import { catalogText } from "@/lib/catalog/selection";
import type { CatalogVariant } from "@/types/product-presentation";

export function VariantBrowser({ rows, selected, select, initialQuery }: {
  rows: CatalogVariant[];
  selected?: CatalogVariant;
  select: (row: CatalogVariant) => void;
  initialQuery: string;
}) {
  const locale = useSiteLocale();
  const { product } = useUiDictionary();
  const [query, setQuery] = useState(initialQuery);
  const terms = catalogText(query).split(/\s+/).filter(Boolean);
  const filtered = rows.filter(row => {
    const key = catalogText([row.sku, row.title, catalogLabel(row.title || "", locale)].join(" "));
    return terms.every(word => key.includes(word));
  });
  if (selected && filtered.includes(selected)) {
    filtered.splice(filtered.indexOf(selected), 1);
    filtered.unshift(selected);
  }
  const label = storefrontText(locale, "Kod veya seçeneğe göre filtrele", "Filter by code or option");
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-surface px-3 focus-within:ring-2 focus-within:ring-ring sm:max-w-md">
          <Search aria-hidden="true" className="size-4 shrink-0 text-text-muted" />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            aria-label={label} placeholder={label} className="h-12 w-full min-w-0 bg-transparent text-sm outline-none" />
        </label>
        <span role="status" className="text-sm font-semibold tabular-nums">{filtered.length} / {rows.length}</span>
      </div>
      {!filtered.length && <button type="button" onClick={() => setQuery("")} className="text-sm font-semibold text-primary underline">
        {storefrontText(locale, "Eşleşme yok. Tüm modelleri göster", "No matches. Show all models")}
      </button>}
      <table className="block w-full rounded-2xl border border-border bg-surface text-left md:table">
        <thead className="sr-only text-sm text-text-muted md:not-sr-only">
          <tr>{[product.variantModel, product.skuCode, product.status, storefrontText(locale, "Seçim", "Selection")].map(s =>
            <th key={s} scope="col" className="p-4">{s}</th>)}</tr>
        </thead>
        <tbody className="block divide-y divide-border md:table-row-group">
          {filtered.map((row, index) => (
            <tr key={row.id || index} className={`grid grid-cols-2 items-center gap-2 p-4 text-sm md:table-row ${selected === row ? "bg-primary/5" : ""}`}>
              <td className="col-span-2 md:p-4">{catalogLabel(row.title || "", locale)}</td>
              <td className="break-words font-mono font-bold text-primary md:p-4">{row.sku || (storefrontText(locale, "Seçime göre", "By option"))}</td>
              <td className="text-right md:p-4 md:text-left">{row.isActive === false ? product.inactive :
                <span className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-success"><Check className="size-4" />{product.inStock}</span>}</td>
              <td className="col-span-2 md:p-4 md:text-right">
                {row.isActive !== false && <button type="button" onClick={() => select(row)} aria-pressed={selected === row}
                  aria-label={`${storefrontText(locale, "Seç", "Select")} ${row.sku || ""} ${catalogLabel(row.title || "", locale)}`}
                  className="min-h-10 w-full rounded-lg border border-primary/30 px-4 font-semibold text-primary hover:bg-primary/10 aria-pressed:bg-primary aria-pressed:text-primary-foreground md:w-auto">
                  {selected === row ? (storefrontText(locale, "Seçili", "Selected")) : storefrontText(locale, "Seç", "Select")}
                </button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
