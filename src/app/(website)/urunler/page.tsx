import { alternates } from "@/lib/i18n/metadata";
import React from "react";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { CatalogFilters } from "@/components/product/CatalogFilters";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import {
  Search,
  ChevronRight,
  LayoutGrid,
  ChevronDown,
  X,
  PackageX,
  ChevronLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { appendFilters, filterRows, codeKey, codeMatches, dimensionLabel } from "@/lib/catalog/selection";
import { catalogLabel } from "@/lib/i18n/catalogLabels";
import { getVariantSelection } from "@/lib/sku-engine/storefrontSelection";
import { parseLegacyAttributes } from "@/lib/sku-engine/legacyPunch";
import { getProductsPath } from "@/lib/i18n/routing";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();

  return locale === "en"
    ? {
        title: "Products",
        alternates: alternates(locale, getProductsPath),
        description:
          "Explore Ertip Medical's medical device catalog, professional instruments and innovative clinical solutions.",
      }
    : {
        title: "Ürünlerimiz",
        alternates: alternates(locale, getProductsPath),
        description:
          "Ertip Medikal yenilikçi cihaz kataloğu. Saç ekim motorları, iğnesiz anestezi cihazları ve tüm medikal çözümlerimiz.",
      };
}

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function ProductsPage({ searchParams }: Props) {
  const [payload, params, locale] = await Promise.all([
    getPayload({ config: configPromise }),
    searchParams,
    getRequestLocale(),
  ]);

  const labels =
    locale === "en"
      ? {
          heading: "Product Catalog",
          intro: "Find the medical device you need quickly.",
          searchHeading: "Search Product / SKU",
          searchPlaceholder: "e.g. CV-14 or FUE...",
          searchAria: "Search products",
          categories: "Categories",
          allProducts: "All Products",
          foundPrefix: "Found",
          foundSuffix: "products.",
          page: "Page",
          searchChip: "Search",
          categoryChip: "Category",
          clearAll: "Clear All",
          emptyTitle: "No Results Found",
          emptyDescription:
            "No product or SKU matches your criteria. Try a different search term or browse the full catalog.",
          showCatalog: "Show Full Catalog",
          inspect: "View Product",
          model: "Model",
          previous: "Previous page",
          next: "Next page",
        }
      : {
          heading: "Ürün Kataloğu",
          intro: "İhtiyacınız olan medikal cihazı hızlıca bulun.",
          searchHeading: "Ürün / SKU Ara",
          searchPlaceholder: "Örn: CV-14 veya FUE...",
          searchAria: "Ürün ara",
          categories: "Kategoriler",
          allProducts: "Tüm Ürünler",
          foundPrefix: "Toplam",
          foundSuffix: "ürün bulundu.",
          page: "Sayfa",
          searchChip: "Arama",
          categoryChip: "Kategori",
          clearAll: "Tümünü Temizle",
          emptyTitle: "Sonuç Bulunamadı",
          emptyDescription:
            "Aradığınız kriterlere uygun ürün veya SKU kodu sistemimizde bulunmuyor. Farklı kelimelerle aramayı deneyebilirsiniz.",
          showCatalog: "Tüm Kataloğu Göster",
          inspect: "Ürünü İncele",
          model: "Model",
          previous: "Önceki sayfa",
          next: "Sonraki sayfa",
        };
  const catalogPath = getProductsPath(locale);

  const query = typeof params.q === "string" ? params.q.trim() : "";
  const categorySlug =
    typeof params.category === "string" ? params.category : "";
  const parsedPage =
    typeof params.page === "string" ? Number.parseInt(params.page, 10) : 1;
  const currentPage =
    Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;
  const pageSize = 12;

  const [{ docs: categoryList }, { docs: index }] = await Promise.all([payload.find({
    collection: "categories",
    locale,
    fallbackLocale: false,
    where: { slug: { exists: true } },
    pagination: false,
    depth: 0,
    select: { title: true, slug: true, parent: true },
  }), payload.find({
    collection: "products", locale, fallbackLocale: false, depth: 0, pagination: false,
    where: { _status: { equals: "published" }, slug: { exists: true } },
    select: {
      category: true,
      ...(query ? { sku: true, variants: { sku: true, isActive: true } } : {}),
    },
  })]);
  const groups = new Set(index.flatMap(item => item.category?.map(id => typeof id === "number" ? id : id.id) ?? []));
  const categories = categoryList.filter(group => {
    if (groups.has(group.id)) return true;
    return categoryList.some(child => groups.has(child.id) &&
      (typeof child.parent === "number" ? child.parent : child.parent?.id) === group.id);
  });

  const parentCategories = categories.filter(
    (category: any) => !category.parent,
  );
  const getChildren = (parentId: string | number) =>
    categories.filter((category: any) => {
      if (!category.parent) return false;
      const relationshipId =
        typeof category.parent === "object"
          ? category.parent.id
          : category.parent;
      return String(relationshipId) === String(parentId);
    });

  const activeCategory = categories.find(
    (category: any) => category.slug === categorySlug,
  );
  const categoryIds: (string | number)[] = [];

  if (activeCategory) {
    categoryIds.push(activeCategory.id);
    getChildren(activeCategory.id).forEach((child: any) => {
      categoryIds.push(child.id);
    });
  }

  const whereClause: any = {
    _status: { equals: "published" },
    slug: { exists: true },
  };

  const exact = query ? index.filter((product: Pick<import("@/payload-types").Product, "category" | "sku" | "variants">) =>
    (!categoryIds.length || product.category?.some(id => categoryIds.includes(typeof id === "number" ? id : id.id))) &&
    (codeKey(product.sku) === codeKey(query) || codeMatches(product.variants ?? [], query).length)
  ) : [];

  if (exact.length) {
    whereClause.id = { in: exact.map(item => item.id) };
  } else if (query) {
    whereClause.or = [
      { title: { like: query } },
      { sku: { like: query } },
      { "variants.sku": { like: query } },
      { "variants.title": { like: query } },
    ];
  }

  if (categorySlug && !activeCategory) whereClause.id = { equals: -1 };
  if (categoryIds.length > 0) {
    whereClause.category = { in: categoryIds };
  }

  // Facets come from active combinations in this category, before pagination.
  const features = [params.feature ?? []].flat();
  const values = [params.value ?? []].flat();
  const requested = new Map(features.map((name,i) => [name, values[i]] as const));
  const rows: Parameters<typeof filterRows>[0] = [];
  if (activeCategory && !query) {
    const { docs } = await payload.find({
      collection: "products", locale, fallbackLocale: false, depth: 0, pagination: false,
      where: whereClause, select: {
        attributes: true, variants: { title: true, isActive: true, combinationKey: true },
      },
    });
    for (const item of docs) {
      const attrs = parseLegacyAttributes(item.attributes);
      for (const row of item.variants ?? []) {
        if (row.isActive === false) continue;
        rows.push({ productId: item.id, id: row.id, selection: getVariantSelection(attrs, row) });
      }
    }
  }
  const {filters, options:facets, match:matchingRows, choices} = filterRows(rows,requested);
  if (filters.size) whereClause.id = matchingRows.size ? { in: [...matchingRows.keys()] } : { equals: -1 };

  const {
    docs: products,
    totalPages,
    totalDocs,
    hasPrevPage,
    hasNextPage,
    prevPage,
    nextPage,
  } = await payload.find({
    collection: "products",
    locale,
    fallbackLocale: false,
    where: whereClause,
    sort: ["_order", "id"],
    limit: pageSize,
    page: currentPage,
    depth: 1,
    select: {
      title: true,
      slug: true,
      mainImage: true,
      sku: true,
      variants: { isActive: true, title: true, sku: true },
      attributes: true,
      shortDescription: true,
    },
  });

  const buildCatalogUrl = (urlParams: URLSearchParams) => {
    const queryString = urlParams.toString();
    return queryString ? `${catalogPath}?${queryString}` : catalogPath;
  };

  const buildPageUrl = (pageNumber: number) => {
    const urlParams = new URLSearchParams();
    if (query) urlParams.set("q", query);
    if (categorySlug) urlParams.set("category", categorySlug);
    appendFilters(urlParams, filters);
    urlParams.set("page", pageNumber.toString());
    return buildCatalogUrl(urlParams);
  };

  return (
    <div className="min-h-screen bg-background pb-16 pt-6 md:pb-20 md:pt-9">
      <div className="mb-6 md:mb-8">
        <div className="container mx-auto max-w-7xl px-4">
          <h1 className="mb-2 text-3xl font-bold text-text-main">
            {labels.heading}
          </h1>
          <p className="text-text-muted">{labels.intro}</p>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid gap-5 lg:grid-cols-[244px_minmax(0,1fr)] lg:items-start lg:gap-7">
          <aside className="min-w-0 space-y-3 lg:sticky lg:top-24">
            <div className="rounded-[var(--radius-xl)] border border-border/80 bg-surface p-4">
              <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-text-main">
                <Search className="h-5 w-5 text-primary" />{" "}
                {labels.searchHeading}
              </h2>
              <form action={catalogPath} method="GET" className="relative">
                {categorySlug && (
                  <input type="hidden" name="category" value={categorySlug} />
                )}
                <input
                  type="text"
                  name="q"
                  aria-label={labels.searchAria}
                  defaultValue={query}
                  placeholder={labels.searchPlaceholder}
                  className="w-full rounded-[var(--radius)] border border-input bg-background py-3 pl-4 pr-12 text-sm font-medium text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-2 focus:ring-ring/30"
                />
                <button
                  type="submit"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg bg-primary p-1.5 text-primary-foreground transition-colors hover:bg-primary/90"
                  aria-label={labels.searchAria}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </form>
            </div>

            <CatalogFilters
              key={categorySlug}
              label={labels.categories}
              activeLabel={activeCategory?.title}
            >
              <h2 className="mb-3 hidden items-center gap-2 text-sm font-semibold text-text-main lg:flex">
                <LayoutGrid className="size-4 text-primary" />{" "}
                {labels.categories}
              </h2>
              <nav aria-label={labels.categories} className="space-y-1">
                <Link
                  href={buildCatalogUrl(
                    new URLSearchParams(query ? { q: query } : {}),
                  )}
                  aria-current={!categorySlug ? "page" : undefined}
                  className={`flex min-h-10 items-center rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${!categorySlug ? "bg-primary text-primary-foreground" : "text-text-muted hover:bg-surface-muted hover:text-text-main"}`}
                >
                  {labels.allProducts}
                </Link>
                {parentCategories.map((parent: any) => {
                  const children = getChildren(parent.id);
                  const isParentActive = categorySlug === parent.slug;
                  const isChildActive = children.some(
                    (child: any) => child.slug === categorySlug,
                  );
                  const href = buildCatalogUrl(
                    new URLSearchParams({
                      category: parent.slug,
                      ...(query ? { q: query } : {}),
                    }),
                  );
                  const linkClass = `flex min-h-10 flex-1 items-center rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isParentActive ? "bg-primary/10 text-primary" : "text-text-muted hover:bg-surface-muted hover:text-text-main"}`;
                  if (!children.length)
                    return (
                      <Link
                        key={parent.id}
                        href={href}
                        aria-current={isParentActive ? "page" : undefined}
                        className={linkClass}
                      >
                        {parent.title}
                      </Link>
                    );
                  return (
                    <details
                      key={parent.id}
                      open={isParentActive || isChildActive}
                      className="group/category"
                    >
                      <summary
                        className={`flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm font-semibold hover:bg-surface-muted [&::-webkit-details-marker]:hidden ${isParentActive || isChildActive ? "bg-primary/10 text-primary" : "text-text-main"}`}
                      >
                        {parent.title}
                        <ChevronDown
                          className="size-4 shrink-0 transition-transform group-open/category:rotate-180"
                          aria-hidden="true"
                        />
                      </summary>
                      <div className="my-1 ml-3 space-y-0.5 border-l border-border pl-2">
                        <Link
                          href={href}
                          aria-current={isParentActive ? "page" : undefined}
                          className={linkClass}
                        >
                          {labels.allProducts}
                        </Link>
                        {children.map((child: any) => (
                          <Link
                            key={child.id}
                            href={buildCatalogUrl(
                              new URLSearchParams({
                                category: child.slug,
                                ...(query ? { q: query } : {}),
                              }),
                            )}
                            aria-current={
                              categorySlug === child.slug ? "page" : undefined
                            }
                            className={`flex min-h-10 items-center rounded-lg px-3 py-2 text-sm transition-colors ${categorySlug === child.slug ? "bg-primary/10 font-semibold text-primary" : "text-text-muted hover:bg-surface-muted hover:text-text-main"}`}
                          >
                            {child.title}
                          </Link>
                        ))}
                      </div>
                    </details>
                  );
                })}
              </nav>
            </CatalogFilters>
          </aside>

          <div className="min-w-0">
            <div className="mb-4 flex flex-col justify-between gap-3 border-b border-border pb-4 sm:flex-row sm:items-center">
              <p className="text-sm font-medium text-text-muted">
                {labels.foundPrefix}{" "}
                <strong className="text-base text-text-main">
                  {totalDocs}
                </strong>{" "}
                {labels.foundSuffix} ({labels.page} {currentPage}/
                {totalPages || 1})
              </p>

              {(query || categorySlug) && (
                <div className="flex flex-wrap gap-2">
                  {query && (
                    <Link
                      href={`${catalogPath}${categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : ""}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-surface-muted px-3 py-1.5 text-xs font-bold text-text-main transition-colors hover:bg-error/10 hover:text-error"
                    >
                      {labels.searchChip}: &quot;{query}&quot;{" "}
                      <X className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  {categorySlug && activeCategory && (
                    <Link
                      href={`${catalogPath}${query ? `?q=${encodeURIComponent(query)}` : ""}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary transition-colors hover:bg-error/10 hover:text-error"
                    >
                      {labels.categoryChip}: {activeCategory.title}{" "}
                      <X className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <Link
                    href={catalogPath}
                    className="ml-2 inline-flex items-center gap-1.5 px-2 py-1.5 text-xs font-bold text-text-muted underline transition-colors hover:text-text-main"
                  >
                    {labels.clearAll}
                  </Link>
                </div>
              )}
            </div>

            {exact.length > 0 && (
              <p className="mb-4 text-sm font-semibold text-primary">
                {locale === "en" ? "Exact product code" : "Tam kod eşleşmesi"} · {query}
              </p>
            )}
            {!!facets.size && (
              <div className="mb-4 flex flex-wrap items-start gap-2">
                {Array.from(facets).filter(([, options]) => options.size > 1).map(([name, options]) => (
                  <details name="catalog-features" key={name} className="group rounded-xl border border-border bg-surface px-3 open:order-last open:w-full">
                    <summary className="cursor-pointer py-3 text-sm font-semibold text-text-main">
                      {catalogLabel(name, locale)}{dimensionLabel(name, [...options])}
                      {filters.has(name) && <span className="ml-2 text-primary">{catalogLabel(filters.get(name)!, locale)}</span>}
                    </summary>
                    <div className="flex flex-wrap gap-2 pb-3">
                      {[...options].map(option => {
                        const active = filters.get(name) === option;
                        if (!active && !choices.get(name)?.has(option)) return null;
                        const next = new Map(filters);
                        if (active) next.delete(name);
                        else next.set(name, option);
                        const params = appendFilters(new URLSearchParams({ category: categorySlug }), next);
                        return <Link key={option} scroll={false} prefetch={false} href={buildCatalogUrl(params)} aria-current={active ? "true" : undefined}
                          className="flex min-h-11 items-center gap-2 rounded-lg border border-border px-3 text-sm hover:border-primary aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground">
                          {catalogLabel(option, locale)}{active && <X className="size-4" />}
                        </Link>;
                      })}
                    </div>
                  </details>
                ))}
                {!!filters.size && <Link scroll={false} href={buildCatalogUrl(new URLSearchParams({category: categorySlug}))}
                  className="px-2 py-3 text-sm font-semibold text-primary underline">
                  {locale === "en" ? "Clear options" : "Seçenekleri temizle"}
                </Link>}
              </div>
            )}
            {products.length === 0 ? (
              <div className="flex min-h-[400px] flex-col items-center justify-center rounded-[var(--radius-2xl)] border border-border bg-surface px-5 py-12 text-center shadow-sm">
                <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-surface-muted text-text-muted">
                  <PackageX className="h-10 w-10" />
                </div>
                <h2 className="mb-2 text-2xl font-bold text-text-main">
                  {labels.emptyTitle}
                </h2>
                <p className="mb-8 max-w-md text-text-muted">
                  {labels.emptyDescription}
                </p>
                <Button asChild size="lg" className="rounded-xl font-bold">
                  <Link href={catalogPath}>{labels.showCatalog}</Link>
                </Button>
                <Link href={`/${locale}/contact`} className="mt-5 font-semibold text-primary underline">
                  {locale === "en" ? "Ask for product support" : "Ürün desteği al"}
                </Link>
              </div>
            ) : (
              <>
                <div className={products.length === 1 ? "grid max-w-md" : "grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3"}>
                  {products.map((product: any) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      query={query}
                      variantId={filters.size ? matchingRows.get(product.id) : undefined}
                      locale={locale}
                    />
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="mt-8 flex flex-wrap items-center justify-center gap-0.5 sm:gap-2">
                    {hasPrevPage && prevPage ? (
                      <Link
                        href={buildPageUrl(prevPage)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-muted shadow-sm transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
                        aria-label={labels.previous}
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </Link>
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 cursor-not-allowed items-center justify-center rounded-xl border border-border bg-surface-muted text-text-muted/50">
                        <ChevronLeft className="h-5 w-5" />
                      </div>
                    )}

                    <div className="flex h-10 items-center gap-0.5 sm:gap-1">
                      {Array.from(
                        { length: totalPages },
                        (_, index) => index + 1,
                      )
                        .filter(
                          (number) =>
                            number === 1 ||
                            number === totalPages ||
                            Math.abs(number - currentPage) <= 1,
                        )
                        .flatMap((number, index, pages) =>
                          index > 0 && number - pages[index - 1] > 1
                            ? [-number, number]
                            : [number],
                        )
                        .map((pageNumber) =>
                          pageNumber < 0 ? (
                            <span
                              key={pageNumber}
                              className="px-1 text-text-muted"
                              aria-hidden="true"
                            >
                              …
                            </span>
                          ) : (
                            <Link
                              key={pageNumber}
                              href={buildPageUrl(pageNumber)}
                              aria-current={
                                currentPage === pageNumber ? "page" : undefined
                              }
                              className={`flex h-8 w-7 items-center justify-center rounded-lg text-sm font-bold transition-all sm:w-8 ${
                                currentPage === pageNumber
                                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/20"
                                  : "text-text-muted hover:bg-surface-muted hover:text-text-main"
                              }`}
                            >
                              {pageNumber}
                            </Link>
                          ),
                        )}
                    </div>

                    {hasNextPage && nextPage ? (
                      <Link
                        href={buildPageUrl(nextPage)}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-muted shadow-sm transition-all hover:border-primary hover:bg-primary/5 hover:text-primary"
                        aria-label={labels.next}
                      >
                        <ChevronRight className="h-5 w-5" />
                      </Link>
                    ) : (
                      <div className="flex h-9 w-9 shrink-0 cursor-not-allowed items-center justify-center rounded-xl border border-border bg-surface-muted text-text-muted/50">
                        <ChevronRight className="h-5 w-5" />
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
