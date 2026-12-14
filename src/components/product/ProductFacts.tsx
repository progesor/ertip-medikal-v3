import { storefrontText } from "@/lib/i18n/storefrontText";
import { ChevronDown, Ruler } from "lucide-react";
import type { Product } from "@/payload-types";
import type { SiteLocale } from "@/lib/i18n/config";

type Facts = NonNullable<Product["specs"]>;

function Rows({ facts }: { facts: Facts }) {
  return (
    <dl className="text-sm [overflow-wrap:anywhere]">
      {facts.map(({ id, key, value }, i) => (
        <div key={id ?? i} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-baseline gap-3 border-t border-border/75 py-3">
          <dt className="text-text-muted">{key}</dt>
          <dd className="text-right font-semibold text-text-main">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProductFacts({ facts, locale }: { facts: Facts; locale: SiteLocale }) {
  const en = locale === "en";
  return (
    <section id="product-specs" aria-labelledby="spec-heading" tabIndex={-1}
      className="scroll-mt-24 rounded-2xl border border-border bg-surface-muted px-4 py-2 focus:outline-none sm:px-6">
      <h2 id="spec-heading" className="flex items-center gap-2 py-3 text-lg font-bold">
        <Ruler aria-hidden className="size-5 text-primary" />
        {storefrontText(locale, "Teknik özellikler", "Specifications")}
      </h2>
      <Rows facts={facts.slice(0, 5)} />
      {facts.length > 5 && (
        <details className="group border-t border-border">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-2 text-sm font-semibold text-primary [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{locale === "pt-br" ? `Ver todas as especificações (${facts.length})` : locale === "es" ? `Ver todas las especificaciones (${facts.length})` : en ? `Show all ${facts.length} specifications` : `Tüm özellikleri göster (${facts.length})`}</span>
            <span className="hidden group-open:block">{storefrontText(locale, "Daha az göster", "Show fewer")}</span>
            <ChevronDown aria-hidden className="size-4 group-open:rotate-180" />
          </summary>
          <Rows facts={facts.slice(5)} />
        </details>
      )}
    </section>
  );
}
