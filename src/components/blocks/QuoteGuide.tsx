import Link from "next/link";
import type { SiteLocale } from "@/lib/i18n/config";
import { getProductsPath, getQuoteCartPath } from "@/lib/i18n/routing";

export function QuoteGuide({ locale }: { locale: SiteLocale }) {
  const en = locale === "en";
  const steps = en ? [
    ["Find the product", "Search the catalog by product name or code, then select a model."],
    ["Check the options", "Review the code and specifications. Add the selection to your quote list."],
    ["Send your request", "Adjust quantities and add your contact details. Our team will contact you about pricing and delivery."],
  ] : [
    ["Ürünü bulun", "Katalogda ürün adıyla veya koduyla arayın, modeli seçin."],
    ["Seçenekleri kontrol edin", "Kodu ve özellikleri doğrulayın. İlgilendiğiniz modeli teklif listenize ekleyin."],
    ["Talebinizi gönderin", "Adedi belirleyin ve iletişim bilgilerinizi ekleyin. Ekibimiz fiyat ve teslimat için size ulaşsın."],
  ];
  return <section id="quote-guide" className="scroll-mt-20 bg-surface-inverse text-surface-inverse-foreground">
    <div className="container mx-auto max-w-7xl px-4 py-12 md:py-16">
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl">{en ? "How to request a quote" : "Teklif nasıl alınır?"}</h2>
      <ol className="my-8 grid gap-6 md:grid-cols-3">{steps.map(([name, body],i) =>
        <li key={name} className="border-t border-current/20 pt-5">
          <h3 className="text-lg font-semibold"><span className="mr-3 font-mono text-sm opacity-75">0{i+1}</span>{name}</h3>
          <p className="mt-2 max-w-sm leading-relaxed opacity-85">{body}</p>
        </li>)}</ol>
      <div className="flex flex-wrap items-center gap-5 text-sm font-bold">
        <Link className="rounded-xl bg-background px-5 py-3 text-primary" href={getProductsPath(locale)}>{en ? "Browse catalog" : "Kataloğa git"}</Link>
        <Link className="underline underline-offset-4" href={getQuoteCartPath(locale)}>{en ? "My quote list" : "Teklif listem"}</Link>
      </div>
    </div>
  </section>;
}
