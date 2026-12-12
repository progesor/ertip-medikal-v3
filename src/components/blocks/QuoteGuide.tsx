import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";
import { getProductsPath, getQuoteCartPath, localizeInternalHref } from "@/lib/i18n/routing";

type Support = {
  title?: string | null;
  features?: { featureTitle: string; link?: string | null }[] | null;
};

export function QuoteGuide({ locale, support }: { locale: SiteLocale; support?: Support }) {
  const en = locale === "en";
  const steps = en ? [
    "Find a product by name or code.",
    "Choose the options and add the product to your quote list.",
    "Check quantities and send your contact details for pricing and delivery information.",
  ] : [
    "Ürünü adıyla veya koduyla bulun.",
    "Seçenekleri belirleyip ürünü teklif listenize ekleyin.",
    "Adetleri kontrol edin. Fiyat ve teslimat bilgisi için iletişim bilgilerinizi gönderin.",
  ];
  return (
    <section id="quote-guide" className="scroll-mt-20 bg-surface-inverse text-surface-inverse-foreground">
      <div className="container mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[3fr_2fr] md:gap-14 md:py-12">
        <div>
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{en ? "How to request a quote" : "Teklif nasıl alınır?"}</h2>
          <ol className="my-6 space-y-3">
            {steps.map((step, i) => (
              <li key={step} className="flex items-baseline gap-4 text-pretty">
                <span aria-hidden className="font-mono text-sm opacity-70">0{i+1}</span>{step}
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-5 text-sm font-bold">
            <Link className="rounded-xl bg-background px-5 py-3 text-primary hover:bg-surface-muted" href={getProductsPath(locale)}>
              {en ? "Browse catalog" : "Kataloğa git"}
            </Link>
            <Link className="underline underline-offset-4" href={getQuoteCartPath(locale)}>{en ? "My quote list" : "Teklif listem"}</Link>
          </div>
        </div>
        {support && (
          <nav className="md:border-l md:border-current/20 md:pl-10 lg:pl-14" aria-labelledby="support-title">
            <h2 id="support-title" className="mb-4 text-2xl font-bold tracking-tight md:text-3xl">{support.title || (en ? "Support" : "Destek")}</h2>
            {support.features?.map(item => item.link && item.link !== "/products" && (
              <Link key={item.link} href={localizeInternalHref(item.link, locale)}
                className="flex items-center justify-between gap-2 border-b border-current/20 py-4 font-medium hover:underline">
                {item.featureTitle}<ArrowUpRight className="size-5" aria-hidden />
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
