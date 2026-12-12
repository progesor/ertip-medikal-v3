import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, PlayCircle } from "lucide-react";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getProductsPath } from "@/lib/i18n/routing";
import { ShowroomFilm } from "@/components/product/ShowroomFilm";

const models = [
  ["Comfort VIP", "comfort-vip", "94", "comfort"],
  ["Elegance", "elegance", "95", "elegance"],
  ["Luxury", "luxury", "96", "luxury"],
];

export async function ChairGuide() {
  const locale = await getRequestLocale();
  const en = locale === "en";
  return <section className="border-t border-border bg-background">
    <div className="container mx-auto max-w-7xl px-4 py-10 md:py-14">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">{en ? "Selection guide" : "Seçim rehberi"}</p>
          <h2 className="text-balance text-3xl font-bold tracking-tight text-text-main md:text-4xl">
            {en ? "Compare medical chairs" : "Medikal koltukları karşılaştırın"}</h2>
        </div>
        <Link href={getProductsPath(locale) + "?category=hair-transplant-and-aesthetic-treatment-chairs"}
          className="inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline">
          {en ? "View all three models" : "Üç modeli katalogda gör"}<ArrowUpRight className="size-4" /></Link>
      </div>
      <p className="mb-6 max-w-3xl leading-relaxed text-text-muted">{en ?
        "All three models offer 3 or 4 motors. Compare the standard armrest mounting, then select the upholstery, headrest and control on the product page." :
        "Üç modelde de 3 veya 4 motor seçebilirsiniz. Standart kolçak bağlantısını karşılaştırın, ardından ürün sayfasında döşeme, başlık ve kumandayı seçin."}</p>
      <div className="grid gap-3 md:grid-cols-3 md:gap-5">
        {models.map(([name, slug, id, file]) =>
          <Link key={slug} href={getProductsPath(locale,slug + "-hair-transplant-and-aesthetic-treatment-chair")}
            className="group flex min-w-0 items-center overflow-hidden rounded-2xl border border-border bg-surface hover:border-primary/60 md:block">
            <div className="relative aspect-square w-[34%] shrink-0 md:aspect-[2/1] md:w-full">
              <Image src={`/showroom/ertip-studio-${id}-${file}-arms-v1.webp`} fill sizes="(max-width: 768px) 32vw, 390px"
                className="object-cover" alt={name + (en ? " armrest" : " kolçak detayı")} />
            </div>
            <div className="flex flex-1 items-center justify-between gap-2 p-4 md:p-5">
              <div>
                <h3 className="text-lg font-bold text-text-main group-hover:text-primary md:text-xl">{name}</h3>
                <p className="mt-1 text-sm text-text-muted">{slug === "elegance"
                  ? en ? "Side-mounted armrests" : "Yandan bağlantılı kolçak"
                  : en ? "Back-mounted armrests" : "Sırttan bağlantılı kolçak"}</p>
              </div>
              <ArrowUpRight className="size-5 shrink-0 text-primary" />
            </div>
          </Link>)}
      </div>
      <details className="mt-5">
        <summary className="flex min-h-11 w-fit cursor-pointer items-center gap-2 text-sm font-bold text-primary hover:underline">
          <PlayCircle className="size-5" />{en ? "Watch the comparison · 20 sec" : "Karşılaştırmayı izle · 20 sn"}
        </summary>
        <ShowroomFilm film="chairs" locale={locale} />
      </details>
    </div>
  </section>;
}
