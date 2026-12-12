import { getThemeSettings } from "@/lib/catalog/theme-settings";
import { presentAttribute } from "@/lib/catalog/finish-swatch";
import { optionGalleryIndex } from "@/lib/catalog/option-galleries";
import { ProductStage } from "@/components/blocks/ProductStage";
import { visibleAccessories, visibleDrawings } from "@/lib/catalog/product-sections";
import { VisualGuide } from "@/components/blocks/VisualGuide";
import { productMedia } from "@/lib/catalog/product-media";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { studioImages } from "@/lib/catalog/showroom";
import { publicDocuments, productSchema } from "@/lib/catalog/presentation";
import { serverEnv } from "@/lib/config/env";
import { recordAlternates, shareImage } from "@/lib/i18n/metadata";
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

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  const payload = await getPayload({ config: configPromise });

  const { docs } = await payload.find({
    collection: "products",
    locale,
    fallbackLocale: false,
    where: { slug: { equals: slug }, _status: { equals: "published" } },
    limit: 1,
  });

  const product = docs[0];
  if (!product) {
    return { title: locale === "en" ? "Product Not Found" : "Ürün Bulunamadı" };
  }

  const manualMeta = product.meta || {};
  const finalTitle = manualMeta.title || product.title;
  const finalDesc =
    manualMeta.description ||
    product.shortDescription ||
    (locale === "en"
      ? `Detailed technical specifications and product images for ${product.title}.`
      : `${product.title} hakkında detaylı teknik özellikler ve ürün görselleri.`);
  const ogImage = shareImage(manualMeta.image, product.mainImage);

  return {
    alternates: await recordAlternates(payload, "products", locale, product.id, slug),
    title: finalTitle,
    description: finalDesc,
    keywords: manualMeta.keywords || "",
    openGraph: {
      title: finalTitle,
      description: finalDesc,
      images: [ogImage],
      type: "article",
    },
  };
}

export default async function ProductDetailPage({ params }: Args) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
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

  if (!product) {
    return notFound();
  }

  const labels =
    locale === "en"
      ? {
          catalog: "Product Catalog",
          category: "Category",
          relatedTitle: "Related products",
          relatedDescription:
            "Explore other medical solutions with similar features.",
          allCatalog: "View Full Catalog",
          inspect: "View Details",
        }
      : {
          catalog: "Ürün Kataloğu",
          category: "Kategori",
          relatedTitle: "İlgili ürünler",
          relatedDescription:
            "Bu ürünle benzer özelliklere sahip diğer medikal çözümlerimiz.",
          allCatalog: "Tüm Kataloğu Gör",
          inspect: "Detaylı İncele",
        };
  const catalogPath = getProductsPath(locale);
  const primaryCategory = product.category?.[0];
  const breadcrumbItems = [
    { label: labels.catalog, href: catalogPath },
    ...(primaryCategory
      ? [
          {
            label:
              typeof primaryCategory === "object"
                ? primaryCategory.title
                : labels.category,
            href: `${catalogPath}?category=${
              typeof primaryCategory === "object" ? primaryCategory.slug : ""
            }`,
          },
        ]
      : []),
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

  const alternateLocale = locale === "en" ? "tr" : "en";
  const alternateProduct = await payload
    .findByID({
      collection: "products",
      id: product.id,
      locale: alternateLocale,
      fallbackLocale: false,
      depth: 0,
    })
    .catch(() => null);
  const cartLocalizedIdentity = {
    [locale]: { title: product.title, slug: product.slug },
    ...(alternateProduct?.title && alternateProduct?.slug
      ? {
          [alternateLocale]: {
            title: alternateProduct.title,
            slug: alternateProduct.slug,
          },
        }
      : {}),
  };

  // ProductView is a client component, so this object is serialized to the browser.
  // Protected file relationships and access codes are intentionally excluded.
  const [preview, theme] = await Promise.all([
    studioImages(slug, product.title),
    getThemeSettings(payload),
  ]);
  const imported = typeof product.mainImage === "object" && product.mainImage?.filename &&
    preview[0]?.url === "/showroom/" + product.mainImage.filename;
  const [studio, ...details] = imported ? [] : preview;
  const protectedMedia = product.visualGuides?.length || product.useOptionGalleries || product.showProductFilm || product.showStudioDetails || product.showCloseUps
    ? await getProtectedMediaSnapshot(payload) : undefined;
  const { film, closeUp, generalCloseUp, studioGallery } = productMedia(product, protectedMedia?.ids);
  const optionPhotos = protectedMedia && optionGalleryIndex(product, protectedMedia.ids);
  const drawings = protectedMedia ? visibleDrawings(product, protectedMedia.ids) : [];
  const productForClient = {
    hasDrawings: drawings.length > 0,
    hasAccessories: accessories.length > 0,
    id: product.id, slug: product.slug, title: product.title, description: product.description,
    shortDescription: product.shortDescription, specs: product.specs,
    attributes: product.attributes?.map(attribute => presentAttribute(attribute, theme.variantColors)),
    width: product.width, height: product.height, depth: product.depth, weight: product.weight,
    packaging: product.packaging, logisticDisplayPosition: product.logisticDisplayPosition,
    mainImage: studio ?? product.mainImage,
    studioGallery,
    generalCloseUp,
    galleryLayout: product.galleryLayout ?? "auto",
    gallery: [...details.map(image => ({ image })), ...(product.gallery ?? [])],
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
        variantImages,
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

      <script type="application/ld+json" dangerouslySetInnerHTML={{
        __html: productSchema(product, new URL(getProductsPath(locale, slug), serverEnv.publicSiteUrl).href),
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
            title: product.accessoryTitle?.trim() || (locale === "en" ? "Compatible accessories" : "Uyumlu aksesuarlar"),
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
