import Image from "next/image";
import type { SiteLocale } from "@/lib/i18n/config";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getProductsPath } from "@/lib/i18n/routing";

// These four close-ups complement the full product photos in the categories above.
const details = new Map([
  ["comfort-vip-hair-transplant-and-aesthetic-treatment-chair", "094-comfort-detail-v1"],
  ["ertip-crown-fue-micromotor-for-long-hair", "01-crown-detail-v1"],
  ["ertip-implantation-forceps-with-solid-handle", "03-forceps-detail-v2"],
  ["incuram-dhi-implanter-pen", "019-incuram-detail-v2"],
]);

type Highlight = { slug: string; title: string };

function HomeHighlights({ products, locale, title }: { products: Highlight[]; locale: SiteLocale; title: string }) {
  const [first, ...rest] = products;
  const en = locale === "en";
  const photo = (product: Highlight) => "/showroom/ertip-studio-" + details.get(product.slug) + ".webp";
  return (
    <section className="bg-surface-muted/50 text-text-main">
      <div className="container mx-auto max-w-7xl px-4 py-8 md:py-12">
        <h2 className="mb-6 text-2xl font-bold tracking-tight md:text-3xl">{title}</h2>
        <div className="grid gap-5 md:grid-cols-2 md:gap-8 lg:gap-12">
          <Link href={getProductsPath(locale, first.slug)} className="group relative isolate flex min-h-64 items-end overflow-hidden rounded-2xl bg-surface-inverse p-6 text-surface-inverse-foreground md:min-h-80 lg:p-8">
            <Image alt="" src={photo(first)} fill sizes="(max-width: 767px) 94vw, (max-width: 1280px) 48vw, 600px"
              className="-z-20 object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-surface-inverse via-surface-inverse/60 via-35% to-transparent to-80%" />
            <div>
              <h3 className="max-w-md text-balance text-2xl font-semibold leading-tight lg:text-3xl">{first.title}</h3>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold group-hover:underline">
                {en ? "View product" : "Ürünü incele"} <ArrowRight className="size-4" aria-hidden />
              </span>
            </div>
          </Link>
          <div className="grid grid-rows-3 divide-y divide-border">
            {rest.map(product => (
              <Link key={product.slug} href={getProductsPath(locale, product.slug)}
                className="group flex items-center gap-4 py-4 first:pt-0 last:pb-0 hover:text-primary lg:gap-6">
                <div className="relative aspect-[3/2] w-[30%] max-w-44 shrink-0 overflow-hidden rounded-xl">
                  <Image alt="" src={photo(product)} fill sizes="(max-width: 639px) 28vw, 176px"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
                </div>
                <h3 className="flex-1 text-pretty text-base font-semibold leading-snug lg:text-xl">{product.title}</h3>
                <ArrowRight className="size-5 shrink-0 text-primary motion-safe:transition-transform motion-safe:group-hover:translate-x-1" aria-hidden />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export async function FeaturedProductsBlock({
  isHome,
  title,
  selectionType,
  selectedProducts,
}: any) {
  let productsToDisplay: any[] = [];
  const [payload, locale] = await Promise.all([
    getPayload({ config: configPromise }),
    getRequestLocale(),
  ]);
  const labels =
    locale === "en"
      ? {
          fallbackTitle: "Featured Products",
          catalog: "Explore Full Catalog",
          inspect: "View Product",
        }
      : {
          fallbackTitle: "Öne Çıkan Ürünler",
          catalog: "Tüm Kataloğu İncele",
          inspect: "Ürünü İncele",
        };

  if (selectionType === "featured") {
    const { docs } = await payload.find({
      collection: "products",
      locale,
      fallbackLocale: false,
      where: {
        _status: { equals: "published" },
        isFeatured: { equals: true },
        slug: { exists: true },
      },
      sort: "-updatedAt",
      limit: 4,
      depth: 1,
    });
    productsToDisplay = docs;
  } else if (selectionType === "latest") {
    const { docs } = await payload.find({
      collection: "products",
      locale,
      fallbackLocale: false,
      where: {
        _status: { equals: "published" },
        slug: { exists: true },
      },
      sort: "-createdAt",
      limit: 4,
      depth: 1,
    });
    productsToDisplay = docs;
  } else {
    productsToDisplay =
      selectedProducts?.filter(
        (product: any) =>
          typeof product === "object" &&
          product._status === "published" &&
          typeof product.slug === "string" &&
          product.slug.trim(),
      ) || [];
  }

  if (productsToDisplay.length === 0) return null;

  if (isHome && productsToDisplay.length === details.size &&
      productsToDisplay.every(product => details.has(product.slug))) {
    return <HomeHighlights products={productsToDisplay} locale={locale}
      title={locale === "en" ? "Featured products" : "Öne çıkan ürünler"} />;
  }

  return (
    <section className="border-y border-border bg-surface-muted/50 py-10 md:py-14">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 md:mb-9">
          <h2 className="text-3xl font-bold tracking-tight text-text-main md:text-4xl">
            {title === "Yeni Ürünler" ? "Öne çıkan ürünler" : title || labels.fallbackTitle}
          </h2>
          <Button asChild variant="outline">
            <Link href={getProductsPath(locale)}>
              {labels.catalog} <ArrowRight className="ml-2 size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>
        <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">
          {productsToDisplay.map((product: any) => <ProductCard key={product.id} product={product} locale={locale} />)}
        </div>
      </div>
    </section>
  );
}
