import { siteLocales } from "@/lib/i18n/config";
import { storefrontText } from "@/lib/i18n/storefrontText";
import { cache } from "react";
import type { SiteLocale } from "@/lib/i18n/config";
import { publicMetadata } from "@/lib/seo/metadata";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbSchema } from "@/lib/seo/structured-data";
import { breadcrumbCategory, categoryPath } from "@/lib/catalog/category-pages";
import { cmsShareImage } from "@/lib/catalog/share-image";
import { getThemeSettings } from "@/lib/catalog/theme-settings";
import { presentAttribute } from "@/lib/catalog/finish-swatch";
import { optionGalleryIndex } from "@/lib/catalog/option-galleries";
import { ProductStage } from "@/components/blocks/ProductStage";
import { visibleAccessories, visibleDrawings } from "@/lib/catalog/product-sections";
import { VisualGuide } from "@/components/blocks/VisualGuide";
import { productMedia, publicGallery, publicPhoto } from "@/lib/catalog/product-media";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { publicDocuments, productSchema } from "@/lib/catalog/presentation";
import { serverEnv } from "@/lib/config/env";
import { recordAlternates } from "@/lib/i18n/metadata";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";

import { ProductView } from "@/components/product/ProductView";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getProductsPath } from "@/lib/i18n/routing";

type Args = {
  params: Promise<{
    slug: string;
  }>;
};

const loadProduct = cache(async (locale: SiteLocale, slug: string) => {
  const payload = await getPayload({ config: configPromise });

  const { docs } = await payload.find({
    collection: "products",
    locale,
    fallbackLocale: false,
    where: {
      slug: { equals: slug },
      _status: { equals: "published" },
    },
    limit: 1,
    depth: 2,
  });

  const product = docs[0];
  return { payload, product };
});

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const { payload, product } = await loadProduct(locale, slug);
  if (!product) {
    return { title: storefrontText(locale, "Ürün Bulunamadı", "Product Not Found") };
  }

  const manualMeta = product.meta || {};
  const finalTitle = manualMeta.title || product.title;
  const finalDesc =
    manualMeta.description ||
    product.shortDescription ||
    (locale === "pt-br" ? `Especificações técnicas e imagens de ${product.title}.` : locale === "es" ? `Especificaciones técnicas e imágenes de ${product.title}.` : locale === "en"
      ? `Detailed technical specifications and product images for ${product.title}.`
      : `${product.title} hakkında detaylı teknik özellikler ve ürün görselleri.`);
  const ogImage = await cmsShareImage(locale, manualMeta.image, product.mainImage);

  return publicMetadata({
    locale, title: finalTitle, description: finalDesc, image: ogImage,
    alternates: await recordAlternates(payload, "products", locale, product.id, slug),
    keywords: manualMeta.keywords,
  });
}

export default async function ProductDetailPage({ params }: Args) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const { payload, product } = await loadProduct(locale, slug);

  if (!product) {
    return notFound();
  }

  const labels =
    {
          catalog: storefrontText(locale, "Ürün Kataloğu", "Product Catalog"),
          category: storefrontText(locale, "Kategori", "Category"),
          relatedTitle: storefrontText(locale, "İlgili ürünler", "Related products"),
          relatedDescription:
            storefrontText(locale, "Bu ürünle benzer özelliklere sahip diğer medikal çözümlerimiz.", "Explore other medical solutions with similar features."),
          allCatalog: storefrontText(locale, "Tüm Kataloğu Gör", "View Full Catalog"),
          inspect: storefrontText(locale, "Detaylı İncele", "View Details"),
        };
  const catalogPath = getProductsPath(locale);
  const primaryCategory = breadcrumbCategory(product.category);
  const breadcrumbItems = [
    { label: labels.catalog, href: catalogPath },
    ...(primaryCategory?.slug ? [{
      label: primaryCategory.catalogHeading?.trim() || primaryCategory.title,
      href: categoryPath(locale, primaryCategory.slug),
    }] : []),
    { label: product.title },
  ];

  const accessories = visibleAccessories(product);
  const excludedIds = [product.id, ...accessories.map(item => item.id)];
  let relatedProducts = (product.relatedProducts || []).filter(
    (relatedProduct: any) =>
      typeof relatedProduct === "object" && relatedProduct?._status === "published" &&
      relatedProduct.slug && relatedProduct.title && !excludedIds.includes(relatedProduct.id),
  );

  if (
    relatedProducts.length === 0 &&
    product.category &&
    product.category.length > 0
  ) {
    const catId =
      typeof product.category[0] === "object"
        ? product.category[0].id
        : product.category[0];
    const { docs: sameCategoryProducts } = await payload.find({
      collection: "products",
      locale,
      fallbackLocale: false,
      where: {
        category: { in: [catId] },
        id: { not_in: excludedIds },
        slug: { exists: true },
        _status: { equals: "published" },
      },
      limit: 4,
    });
    relatedProducts = sameCategoryProducts;
  }

  const allTitles = await payload.findByID({
    collection: "products", id: product.id, locale: "all", depth: 0,
    fallbackLocale: false, select: { title: true, slug: true },
  }) as unknown as { title: Record<SiteLocale,string>, slug: Record<SiteLocale,string> };
  const cartLocalizedIdentity = Object.fromEntries(siteLocales.flatMap(lang =>
    allTitles.title?.[lang] && allTitles.slug?.[lang]
      ? [[lang, { title: allTitles.title[lang], slug: allTitles.slug[lang] }]] : []
  ));

  // ProductView is a client component, so this object is serialized to the browser.
  // Protected file relationships and access codes are intentionally excluded.
  const [theme, { ids }] = await Promise.all([
    getThemeSettings(payload),
    getProtectedMediaSnapshot(payload),
  ]);
  const { film, closeUp, generalCloseUp, studioGallery } = productMedia(product, ids);
  const optionPhotos = optionGalleryIndex(product, ids);
  const drawings = visibleDrawings(product, ids);
  const cover = publicPhoto(product.mainImage, ids);
  const productForClient = {
    hasDrawings: drawings.length > 0,
    hasAccessories: accessories.length > 0,
    id: product.id, slug: product.slug, title: product.title, description: product.description,
    shortDescription: product.shortDescription, specs: product.specs,
    attributes: product.attributes?.map(attribute => presentAttribute(attribute, theme.variantColors)),
    width: product.width, height: product.height, depth: product.depth, weight: product.weight,
    packaging: product.packaging, logisticDisplayPosition: product.logisticDisplayPosition,
    mainImage: cover && product.mainImage && typeof product.mainImage === "object"
      ? { ...cover, width: product.mainImage.width, height: product.mainImage.height }
      : undefined,
    studioGallery,
    generalCloseUp,
    galleryLayout: product.galleryLayout ?? "auto",
    gallery: publicGallery(product.gallery, ids),
    film,
    videoUrl: product.videoUrl,
    isOriginalErtipProduct: product.isOriginalErtipProduct,
    inheritVariantImagesFromPrevious: optionPhotos ? false : product.inheritVariantImagesFromPrevious,
    hideMainImageWhenVariantSelected: product.hideMainImageWhenVariantSelected,
    sku: product.sku,
    variants: product.variants?.map(({ id, sku, title, combinationKey, isActive, variantImages, variantDetail }) =>
      ({
        id, sku, title, combinationKey, isActive,
        detailPhoto: closeUp({ isActive, variantDetail }),
        galleryMatch: optionPhotos?.({ title, combinationKey, isActive }),
        variantImages: publicGallery(variantImages, ids),
      })),
    publicDocs: publicDocuments(product.publicDocs),
    cartLocalizedIdentity,
    protectedDocs:
      product.protectedDocs?.map((document) => ({
        id: document.id,
        label: document.label,
      })) ?? [],
  };

  return (
    <div className="bg-background min-h-screen pb-12">
      <div className="container mx-auto px-4 max-w-7xl pt-5 md:pt-7">
        <Breadcrumbs items={breadcrumbItems} locale={locale} />
      </div>

      <JsonLd data={breadcrumbSchema(serverEnv.publicSiteUrl, locale, breadcrumbItems)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: productSchema(product, new URL(getProductsPath(locale, slug), serverEnv.publicSiteUrl).href, ids),
      }} />
      <ProductView key={product.slug} product={productForClient} />

      {drawings.length > 0 && (
        <div id="technical-drawing" className="scroll-mt-24">
          {drawings.map((block, index) => <VisualGuide key={block.id || index} block={block} />)}
        </div>
      )}
      {accessories.length > 0 && (
        <div id="accessories" className="scroll-mt-24">
          <ProductStage block={{
            blockType: "productStage", display: "compact",
            title: product.accessoryTitle?.trim() || (storefrontText(locale, "Uyumlu aksesuarlar", "Compatible accessories")),
            items: accessories.map(item => ({ product: item })),
          }} />
        </div>
      )}
      {relatedProducts.length > 0 && (
        <section className="border-t border-border mt-12 py-10 md:mt-16 md:py-14 bg-surface-muted/30">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <h2 className="text-3xl font-black text-text-main mb-2">
                  {labels.relatedTitle}
                </h2>
                <p className="text-text-muted">{labels.relatedDescription}</p>
              </div>
              <Button
                variant="outline"
                className="font-bold shrink-0 border-border text-text-main hover:bg-surface-muted"
                asChild
              >
                <Link href={catalogPath}>{labels.allCatalog}</Link>
              </Button>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
              {relatedProducts.map((relatedProduct: any) => {
                if (typeof relatedProduct !== "object" || !relatedProduct.slug) {
                  return null;
                }

                return <ProductCard key={relatedProduct.id} product={relatedProduct} locale={locale} />;
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
