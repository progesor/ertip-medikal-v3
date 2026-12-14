import { storefrontText } from "@/lib/i18n/storefrontText";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { pageRelations } from "@/lib/catalog/page-relations";
import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getProductsPath } from "@/lib/i18n/routing";

export async function FeaturedProductsBlock({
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
    {
          fallbackTitle: storefrontText(locale, "Öne Çıkan Ürünler", "Featured Products"),
          catalog: storefrontText(locale, "Tüm Kataloğu İncele", "Explore Full Catalog"),
          inspect: storefrontText(locale, "Ürünü İncele", "View Product"),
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
      select: pageRelations.products,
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
      select: pageRelations.products,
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

  return (
    <section className="border-y border-border bg-surface-muted/50 py-10 md:py-14">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 md:mb-9">
          <h2 className="text-3xl font-bold tracking-tight text-text-main md:text-4xl">
            {title || labels.fallbackTitle}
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
