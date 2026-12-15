import { localeInfo, siteLocales } from "@/lib/i18n/config";
import { storefrontText } from "@/lib/i18n/storefrontText";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { cmsShareImage } from "@/lib/catalog/share-image";
import { serverEnv } from "@/lib/config/env";
import { publicMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema } from "@/lib/seo/structured-data";
import { cache } from "react";
import Image from "next/image";
import { arrange, orderedIds, orderPage } from "@/lib/catalog/category-order";
import { categoryIntro, categoryPath, categoryScope, publishedCategories } from "@/lib/catalog/category-pages";
import { publicPhoto } from "@/lib/catalog/product-media";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import type { SiteLocale } from "@/lib/i18n/config";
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
import { exactProductCode, searchProducts } from "@/lib/catalog/quick-search";
import { getProductsPath } from "@/lib/i18n/routing";

export const dynamic = "force-dynamic";

const readCatalog = cache(async (locale: SiteLocale, query: string) => {
  const payload = await getPayload({ config: configPromise });
  const [{ docs: categoryList }, { docs: index }] = await Promise.all([payload.find({
    collection: "categories",
    locale,
    fallbackLocale: false,
    where: { slug: { exists: true } },
    pagination: false,
    depth: 0,
    select: { title: true, slug: true, parent: true, catalogHeading: true, description: true, manualProductOrder: true, showCatalogImage: true },
  }), payload.find({
    collection: "products", locale, fallbackLocale: false, depth: 0, pagination: false,
    where: { _status: { equals: "published" }, slug: { exists: true } },
    select: {
      category: true,
      title: true,
      ...(query ? { slug: true, sku: true, variants: { sku: true, title: true, isActive: true } } : {}),
    },
  })]);
  return { categories: publishedCategories(categoryList, index), index };
});

function catalogParams(params: Awaited<Props["searchParams"]>) {
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const categorySlug = typeof params.category === "string" ? params.category : "";
  const number = typeof params.page === "string" ? Number(params.page) : 1;
  return { query, categorySlug, currentPage: Number.isSafeInteger(number) && number > 0 ? number : 1 };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const locale = await getRequestLocale();
  const { query, categorySlug, currentPage } = catalogParams(await searchParams);
  const { categories } = await readCatalog(locale, query);
  const active = categories.find(row => row.slug === categorySlug);
  const heading = active?.catalogHeading?.trim() || active?.title ||
    (storefrontText(locale, "Saç Ekim Malzemeleri ve Ekipmanları", "Hair Transplant Instruments and Supplies"));
  const canonical = categoryPath(locale, active?.slug, query ? 1 : currentPage);
  const alternateSlug = active ? (await (await getPayload({ config: configPromise })).findByID({
    collection: "categories", id: active.id, depth: 0, locale: "all", fallbackLocale: false, select: { slug: true },
  })).slug as unknown as Record<string,string> : undefined;
  const description = active?.description?.trim() || (storefrontText(locale, "Ertıp FUE punch, mikromotor, implanter, penset ve medikal koltuklarını inceleyin. Ürün kodlarını ve ölçüleri karşılaştırıp kliniğiniz için teklif isteyin.", "Explore Ertıp FUE punches, micromotors, implanters, forceps and medical chairs. Check specifications, choose options and request a quote for your clinic."));
  const pageLabel = currentPage > 1 ? `${storefrontText(locale, "Sayfa", "Page")} ${currentPage}` : "";
  const languages = query ? undefined : Object.fromEntries(siteLocales.flatMap(lang =>
    active && !alternateSlug?.[lang] ? [] :
      [[localeInfo[lang].tag, categoryPath(lang, alternateSlug?.[lang], currentPage)]]
  ));
  return {
    ...publicMetadata({
      locale,
      title: pageLabel ? `${heading} · ${pageLabel}` : heading,
      description: pageLabel ? `${pageLabel} · ${description}` : description,
      alternates: { canonical, languages },
      image: await cmsShareImage(locale),
    }),
    ...(query || (categorySlug && !active) ? { robots: { index: false, follow: true } } : {}),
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
    {
          heading: storefrontText(locale, "Ürün Kataloğu", "Product Catalog"),
          searchHeading: storefrontText(locale, "Ürün adı veya kodu", "Product name or code"),
          searchAria: storefrontText(locale, "Ürün ara", "Search products"),
          categories: storefrontText(locale, "Kategoriler", "Categories"),
          allProducts: storefrontText(locale, "Tüm Ürünler", "All Products"),
          foundPrefix: storefrontText(locale, "Toplam", "Found"),
          foundSuffix: storefrontText(locale, "ürün bulundu.", "products."),
          page: storefrontText(locale, "Sayfa", "Page"),
          searchChip: storefrontText(locale, "Arama", "Search"),
          categoryChip: storefrontText(locale, "Kategori", "Category"),
          clearAll: storefrontText(locale, "Tümünü Temizle", "Clear All"),
          emptyTitle: storefrontText(locale, "Sonuç Bulunamadı", "No Results Found"),
          emptyDescription:
            storefrontText(locale, "Ürün adını veya kodunu kontrol edin ya da tüm kataloğu inceleyin.", "No product or SKU matches your criteria. Try a different search term or browse the full catalog."),
          showCatalog: storefrontText(locale, "Tüm Kataloğu Göster", "Show Full Catalog"),
          previous: storefrontText(locale, "Önceki sayfa", "Previous page"),
          next: storefrontText(locale, "Sonraki sayfa", "Next page"),
        };
  const catalogPath = getProductsPath(locale);

  const { query, categorySlug, currentPage } = catalogParams(params);
  const pageSize = 12;
  const { categories, index } = await readCatalog(locale, query);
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
  if (categorySlug && !activeCategory) notFound();
  if (currentPage > Math.max(1, Math.ceil(index.length / pageSize))) notFound();
  const intro = categoryIntro(query ? "" : activeCategory?.description);
  const categoryIds = categoryScope(categories, activeCategory);
  const cover = activeCategory?.showCatalogImage === true && !query ? await Promise.all([
    payload.findByID({ collection: "categories", id: activeCategory.id, locale, fallbackLocale: false, depth: 1, select: { image: true } }),
    getProtectedMediaSnapshot(payload),
  ]).then(([record, restricted]) => publicPhoto(record.image, restricted.ids)) : undefined;

  const whereClause: any = {
    _status: { equals: "published" },
    slug: { exists: true },
  };

  const scope = categoryIds.length ? index.filter(product =>
    product.category?.some(id => categoryIds.includes(typeof id === "number" ? id : id.id))
  ) : index;
  const results = query ? searchProducts(scope, query) : scope;
  let exact = false;
  if (query) {
    const first = results[0];
    exact = Boolean(first && exactProductCode(first, query));
    whereClause.id = results.length ? { in: results.map(item => item.id) } : { equals: -1 };
  }

  const categoryPage = activeCategory ? orderPage(
    orderedIds(results.map(row => row.id), activeCategory.manualProductOrder),
    currentPage, pageSize
  ) : null;
  if (categoryPage) {
    whereClause.category = { in: categoryIds };
    whereClause.id = { in: categoryPage.ids.length ? categoryPage.ids : [-1] };
  }

  const listing = await payload.find({
    collection: "products",
    locale,
    fallbackLocale: false,
    where: whereClause,
    sort: ["_order", "id"],
    limit: pageSize,
    page: categoryPage ? 1 : currentPage,
    depth: 1,
    select: {
      title: true,
      slug: true,
      mainImage: true,
      catalogImage: true,
      sku: true,
      variants: { isActive: true, title: true, sku: true, combinationKey: true },
      attributes: true,
      shortDescription: true,
    },
  });

  const { totalPages, totalDocs, hasPrevPage, hasNextPage, prevPage, nextPage } = categoryPage?.info ?? listing;
  const products = categoryPage ? arrange(listing.docs, categoryPage.ids) : listing.docs;
  if (currentPage > Math.max(1, totalPages)) notFound();

  const buildCatalogUrl = (urlParams: URLSearchParams) => {
    const queryString = urlParams.toString();
    return queryString ? `${catalogPath}?${queryString}` : catalogPath;
  };

  const buildPageUrl = (pageNumber: number) => {
    const urlParams = new URLSearchParams();
    if (query) urlParams.set("q", query);
    if (categorySlug) urlParams.set("category", categorySlug);
    if (pageNumber > 1) urlParams.set("page", pageNumber.toString());
    return buildCatalogUrl(urlParams);
  };

  const catalogTitle = activeCategory?.catalogHeading?.trim() || activeCategory?.title || labels.heading;
  const origin = serverEnv.publicSiteUrl;
  return (
    <div className="min-h-screen bg-background pb-16 pt-6 md:pb-20 md:pt-9">
      {!query && <>
        <JsonLd data={breadcrumbSchema(origin, locale, [
          ...(activeCategory ? [{ label: labels.heading, href: catalogPath }] : []),
          { label: catalogTitle },
        ])} />
        <JsonLd data={{
          "@context": "https://schema.org", "@type": "CollectionPage",
          url: new URL(categoryPath(locale, activeCategory?.slug, currentPage), origin).href,
          name: catalogTitle, inLanguage: locale,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: products.flatMap((row, index) => row.slug ? [{
              "@type": "ListItem",
              name: row.title,
              position: (currentPage - 1) * pageSize + index + 1,
              url: new URL(getProductsPath(locale, row.slug), origin).href,
            }] : []),
          },
        }} />
      </>}
      <div className="container mx-auto max-w-7xl px-4">
        {activeCategory ? (
          <div className={`mb-4 grid items-center gap-x-3 md:mb-7 md:gap-x-7 ${cover ? "grid-cols-[minmax(0,1fr)_min(30%,16rem)]" : "grid-cols-1"}`}>
            <div className="min-w-0">
              <Link href={catalogPath} className="inline-flex min-h-8 items-center gap-1 text-sm font-semibold text-primary hover:underline">
                <ChevronLeft className="size-4" aria-hidden />{labels.heading}
              </Link>
              <h1 className="mt-1 text-balance text-2xl font-bold leading-tight tracking-tight text-text-main [overflow-wrap:anywhere] md:text-4xl">
                {activeCategory.catalogHeading?.trim() || activeCategory.title}
              </h1>
            </div>
            {cover && <div className="product-media relative aspect-[3/2] w-full overflow-hidden rounded-2xl border border-border/60 md:col-start-2 md:row-span-2 md:row-start-1">
              <Image src={cover.url} alt="" fill sizes="(max-width: 860px) 30vw, 256px" className="object-contain" />
            </div>}
            {(intro.lead || intro.rest) && (
              <div className="col-span-full mt-2 max-w-2xl text-pretty text-sm leading-relaxed text-text-muted [overflow-wrap:anywhere] md:col-span-1 md:self-start md:text-base">
                {intro.lead && <p>{intro.lead}</p>}
                {intro.rest && <details className="group/intro">
                  <summary className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-primary hover:underline [&::-webkit-details-marker]:hidden">
                    <span className="group-open/intro:hidden">{storefrontText(locale, "Devamını oku", "Read more")}</span>
                    <span className="hidden group-open/intro:inline">{storefrontText(locale, "Daha az göster", "Show less")}</span>
                    <ChevronDown className="size-4 group-open/intro:rotate-180" aria-hidden />
                  </summary>
                  <p className="whitespace-pre-line">{intro.rest}</p>
                </details>}
              </div>
            )}
          </div>
        ) : <h1 className="mb-5 text-3xl font-bold tracking-tight text-text-main md:mb-7">{labels.heading}</h1>}
        <div className="grid gap-5 lg:grid-cols-[244px_minmax(0,1fr)] lg:items-start lg:gap-7">
          <aside className="min-w-0 space-y-3 lg:sticky lg:top-24">
            <div className="lg:rounded-[var(--radius-xl)] lg:border lg:border-border/80 lg:bg-surface lg:p-4">
              <h2 className="mb-3 hidden items-center gap-2 text-sm font-semibold text-text-main lg:flex">
                {labels.searchAria}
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
                  placeholder={labels.searchHeading}
                  className="w-full rounded-[var(--radius)] border border-input bg-background py-3 pl-4 pr-12 text-sm font-medium text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-2 focus:ring-ring/30"
                />
                <button
                  title={labels.searchAria}
                  type="submit"
                  className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg bg-primary p-3 text-primary-foreground transition-colors hover:bg-primary/90"
                  aria-label={labels.searchAria}
                >
                  <Search className="h-4 w-4" aria-hidden />
                </button>
              </form>
            </div>

            <CatalogFilters
              key={categorySlug}
              label={labels.categories}
              activeLabel={activeCategory ? (storefrontText(locale, "Kategori değiştir", "Change category")) : undefined}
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
                {labels.foundSuffix}{totalPages > 1 && ` (${labels.page} ${currentPage}/${totalPages})`}
              </p>

              {query && (
                <div className="flex flex-wrap gap-2">
                  {query && (
                    <Link
                      href={`${catalogPath}${categorySlug ? `?category=${encodeURIComponent(categorySlug)}` : ""}`}
                      className="inline-flex items-center gap-1.5 [overflow-wrap:anywhere] rounded-lg bg-surface-muted px-3 py-1.5 text-xs font-bold text-text-main transition-colors hover:bg-error/10 hover:text-error"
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

            {exact && (
              <p className="mb-4 text-sm font-semibold text-primary">
                {storefrontText(locale, "Tam kod eşleşmesi", "Exact product code")} · {query}
              </p>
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
                  {storefrontText(locale, "Ürün desteği al", "Ask for product support")}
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
