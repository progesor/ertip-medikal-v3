import { storefrontText } from "@/lib/i18n/storefrontText";
import { getResolvedUiDictionary } from "@/lib/i18n/resolvedUiDictionary";
import { ProfileHeading } from "./CorporateSections";
import styles from "./CorporateSections.module.css";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { publicPhoto } from "@/lib/catalog/product-media";
import type { Section } from "@/lib/catalog/page-showcase";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, FolderOpen, Package } from "lucide-react";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import { cn } from "@/lib/utils";
import { SectionHeading } from "@/components/blocks/SectionHeading";
import {
  SectionShell,
  type SectionOptions,
} from "@/components/blocks/SectionShell";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getProductsPath } from "@/lib/i18n/routing";

type CategoryRelation =
  | number
  | string
  | { id?: number | string | null }
  | null;

type ProductCategoryShowcaseProps = {
  eyebrow?: string | null;
  isHome?: boolean;
  corporate?: boolean;
  tiles?: Section<"productCategoryShowcase">["tiles"];
  title?: string | null;
  subtitle?: string | null;
  selectionMode?: "topLevel" | "manual" | null;
  layoutMode?: "strip" | "grid" | "featured" | "compact" | null;
  columns?: "2" | "3" | "4" | null;
  categories?: CategoryRelation[] | null;
  cardStyle?: "overlay" | "card" | "minimal" | null;
  imageRatio?: "3:2" | "4:3" | "16:9" | "1:1" | "3:4" | null;
  alignment?: "left" | "center" | null;
  showDescription?: boolean | null;
  showProductCount?: boolean | null;
  includeChildProducts?: boolean | null;
  emptyStateText?: string | null;
  section?: SectionOptions | null;
};

function relationId(value: unknown) {
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (value && typeof value === "object" && "id" in value) {
    const id = (value as { id?: string | number | null }).id;
    return id === undefined || id === null ? "" : String(id);
  }
  return "";
}

function relationIds(value: unknown) {
  if (Array.isArray(value)) {
    return value.map(relationId).filter(Boolean);
  }

  const id = relationId(value);
  return id ? [id] : [];
}

const ratioClasses = {
  "3:2": "aspect-[3/2]",
  "4:3": "aspect-[4/3]",
  "16:9": "aspect-video",
  "1:1": "aspect-square",
  "3:4": "aspect-[3/4]",
} as const;

const columnClasses = {
  "2": "md:grid-cols-2",
  "3": "md:grid-cols-2 xl:grid-cols-3",
  "4": "sm:grid-cols-2 xl:grid-cols-4",
} as const;

export async function ProductCategoryShowcaseBlock({
  eyebrow,
  isHome,
  corporate,
  title,
  subtitle,
  selectionMode = "topLevel",
  layoutMode = "grid",
  columns = "3",
  categories: selectedRelations,
  tiles,
  cardStyle = "overlay",
  imageRatio = "4:3",
  alignment = "center",
  showDescription = true,
  showProductCount = true,
  includeChildProducts = true,
  emptyStateText,
  section,
}: ProductCategoryShowcaseProps) {
  const [payload, locale] = await Promise.all([
    getPayload({ config: configPromise }),
    getRequestLocale(),
  ]);
  const resolvedEmptyStateText =
    emptyStateText ||
    (storefrontText(locale, "Henüz gösterilecek kategori bulunmuyor.", "There are no categories to display yet."));
  const [{ docs: allCategories }, productResult] = await Promise.all([
    payload.find({
      collection: "categories",
      locale,
      fallbackLocale: false,
      where: { slug: { exists: true } },
      pagination: false,
      depth: 1,
      select: { title: true, slug: true, parent: true, description: true, image: true },
    }),
    payload.find({
      collection: "products",
      locale,
      fallbackLocale: false,
      where: {
        _status: { equals: "published" },
        slug: { exists: true },
      },
      pagination: false,
      depth: 0,
      select: { category: true, ...(showProductCount ? { variants: { isActive: true } } : {}) },
    }),
  ]);

  const byId = new Map(allCategories.map((category) => [String(category.id), category]));
  const childrenByParent = new Map<string, string[]>();

  for (const category of allCategories) {
    const parentId = relationId(category.parent);
    if (!parentId) continue;
    childrenByParent.set(parentId, [
      ...(childrenByParent.get(parentId) || []),
      String(category.id),
    ]);
  }

  const selectedIds = (selectedRelations || []).map(relationId).filter(Boolean);
  const selected =
    selectionMode === "manual"
      ? selectedIds.map((id) => byId.get(id)).filter(Boolean)
      : allCategories.filter((category) => !relationId(category.parent));

  const productsByCategory = new Map<string, Map<string, number>>();

  for (const product of productResult.docs) {
    const productId = String(product.id);
    const categoryIds = [...new Set(relationIds(product.category))];
    const activeVariantCount = "variants" in product && Array.isArray(product.variants)
      ? product.variants.filter((variant) => variant?.isActive !== false).length
      : 0;

    for (const categoryId of categoryIds) {
      const categoryProducts =
        productsByCategory.get(categoryId) || new Map<string, number>();
      categoryProducts.set(productId, activeVariantCount);
      productsByCategory.set(categoryId, categoryProducts);
    }
  }

  const collectDescendants = (id: string, seen = new Set<string>()): string[] => {
    if (seen.has(id)) return [];
    seen.add(id);
    const children = childrenByParent.get(id) || [];
    return children.flatMap((childId) => [childId, ...collectDescendants(childId, seen)]);
  };

  const countForCategory = (id: string) => {
    const ids = includeChildProducts ? [id, ...collectDescendants(id)] : [id];
    const products = new Map<string, number>();

    for (const categoryId of ids) {
      for (const [productId, variantCount] of productsByCategory.get(categoryId) || []) {
        if (!products.has(productId)) {
          products.set(productId, variantCount);
        }
      }
    }

    return {
      products: products.size,
      variants: [...products.values()].reduce((total, count) => total + count, 0),
    };
  };

  const categories = selected
    .filter(c => c && countForCategory(String(c.id)).products > 0);
  if (!categories.length && (isHome || layoutMode === "strip")) return null;
  const inverse = section?.background === "dark" || section?.background === "primary";
  if ((corporate || layoutMode === "strip") && categories.length) {
    const { ids } = await getProtectedMediaSnapshot(payload);
    const overrides = new Map(tiles?.map(row => [relationId(row.category), row]));
    const { showcase } = await getResolvedUiDictionary(locale);
    if (corporate) return (
      <section id={section?.anchor || undefined} className={cn(styles.frame, styles.space)}>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2 md:mb-9">
          <ProfileHeading eyebrow={eyebrow} title={title} subtitle={subtitle} />
          <Link href={getProductsPath(locale)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {showcase.allProducts} <ArrowUpRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3 xl:gap-x-12">
          {categories.map(category => {
            if (!category) return null;
            const tile = overrides.get(String(category.id));
            const photo = publicPhoto(tile?.image, ids) ?? publicPhoto(category.image, ids);
            return (
              <Link key={category.id} href={getProductsPath(locale) + "?category=" + encodeURIComponent(category.slug)}
                className="group flex min-w-0 items-center gap-3 border-t border-border py-3 hover:text-primary xl:gap-5 xl:py-4">
                <div className="relative grid aspect-[3/2] w-[75px] shrink-0 place-items-center overflow-hidden rounded-lg bg-surface-muted xl:w-24">
                  {photo ? <Image src={photo.url} alt="" fill sizes="96px"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
                    : <FolderOpen className="size-6 text-text-muted" aria-hidden />}
                </div>
                <div>
                  <h3 className="text-pretty text-[.95rem] font-semibold leading-snug xl:text-base">{tile?.title?.trim() || category.title}</h3>
                  {showDescription && category.description && <p className="mt-1 text-sm text-text-muted">{category.description}</p>}
                  {showProductCount && <p className="mt-1 text-sm text-text-muted">{countForCategory(String(category.id)).products} {storefrontText(locale, "ürün", "products")}</p>}
                </div>
                <ArrowUpRight aria-hidden className="ml-auto size-4 shrink-0 text-text-muted group-hover:text-primary" />
              </Link>
            );
          })}
        </div>
      </section>
    );
    return (
      <SectionShell section={section} defaultBackground="light" defaultSpacing="compact"
        className={section?.spacing === "large" ? "py-8 md:py-10" : section?.spacing === "standard" ? "py-6 md:py-8" : section?.spacing === "compact" ? "py-4 md:py-6" : undefined}>
          {eyebrow && <p className="mb-2 text-xs font-bold uppercase tracking-wider">{eyebrow}</p>}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-x-2 md:mb-6">
            <h2 className="text-2xl font-bold tracking-tight md:text-3xl">
              {title || (storefrontText(locale, "Ürün grupları", "Product groups"))}
            </h2>
            <Link href={getProductsPath(locale)} className={cn("inline-flex min-h-11 items-center gap-1 text-sm font-bold hover:underline", !inverse && "text-primary")}>
              {showcase.allProducts} <ArrowUpRight className="size-4" aria-hidden />
            </Link>
          </div>
          {subtitle && <p className="mb-5 max-w-3xl opacity-80">{subtitle}</p>}
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:gap-4 lg:grid-cols-6">
            {categories.map(category => {
              if (!category) return null;
              const tile = overrides.get(String(category.id));
              const photo = publicPhoto(tile?.image, ids) ?? publicPhoto(category.image, ids);
              return (
                <Link key={category.id} href={getProductsPath(locale) + "?category=" + encodeURIComponent(category.slug)}
                  className="group block rounded-xl hover:underline focus-visible:outline-current">
                  <div className="relative grid aspect-[3/2] place-items-center overflow-hidden rounded-xl bg-surface-muted">
                    {photo?.url ? <Image src={photo.url} alt="" fill
                      sizes="(max-width: 639px) 48vw, (max-width: 1023px) 33vw, (max-width: 1280px) 16vw, 195px"
                      className="object-contain motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
                      : <FolderOpen className="size-8 text-text-muted" aria-hidden />}
                  </div>
                  <h3 className="mt-3 text-balance text-sm font-semibold leading-snug xl:text-base">
                    {tile?.title?.trim() || category.title}
                  </h3>
                  {showDescription && category.description && <p className="mt-1 line-clamp-2 text-sm opacity-80">{category.description}</p>}
                  {showProductCount && <p className="mt-1 text-sm opacity-80">{countForCategory(String(category.id)).products} {storefrontText(locale, "ürün", "products")}</p>}
                </Link>
              );
            })}
          </div>
      </SectionShell>
    );
  }
  const { ids } = await getProtectedMediaSnapshot(payload);
  const resolvedLayout = layoutMode || "grid";
  const resolvedColumns = columns || "3";
  const resolvedCardStyle = cardStyle || "overlay";
  const resolvedRatio = imageRatio || "4:3";

  return (
    <SectionShell
      section={section}
      defaultBackground="muted"
      defaultSpacing="large"
      defaultContentWidth="wide"
    >
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        subtitle={subtitle}
        alignment={alignment}
        inverse={inverse}
        className="mb-7 md:mb-9"
      />

      {categories.length === 0 ? (
        <div className="rounded-[var(--radius-2xl)] border border-dashed border-border p-10 text-center text-current opacity-70">
          {resolvedEmptyStateText}
        </div>
      ) : (
        <div className={cn("grid gap-4 md:gap-5", columnClasses[resolvedColumns], resolvedLayout === "compact" && "grid-cols-2 gap-3 md:gap-5")}>
          {categories.map((category, index) => {
            if (!category) return null;
            const image = publicPhoto(category.image, ids);
            const productCount = countForCategory(String(category.id));
            const featured = resolvedLayout === "featured" && index === 0;
            const compact = resolvedLayout === "compact";
            const href = `${getProductsPath(locale)}?category=${encodeURIComponent(category.slug)}`;

            const countLabel = (
              <>
                <Package className="h-4 w-4" />
                <span>
                  {productCount.products} {storefrontText(locale, "ürün", "products")}
                </span>
                {productCount.variants > 0 && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>
                      {productCount.variants} {storefrontText(locale, "varyant", "variants")}
                    </span>
                  </>
                )}
              </>
            );

            return (
              <Link
                key={category.id}
                href={href}
                className={cn(
                  "group relative overflow-hidden rounded-[var(--radius-2xl)] border transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                  featured && "md:col-span-2",
                  resolvedCardStyle === "card" &&
                    "border-border/70 bg-surface shadow-md shadow-surface-inverse/5 hover:-translate-y-1 hover:shadow-xl",
                  resolvedCardStyle === "minimal" && "border-border bg-transparent",
                  resolvedCardStyle === "overlay" &&
                    "border-border/40 bg-surface-inverse shadow-lg shadow-surface-inverse/10 hover:-translate-y-1 hover:shadow-xl",
                )}
              >
                <div className={cn("product-media relative w-full overflow-hidden", ratioClasses[resolvedRatio])}>
                  {image ? (
                    <Image
                      src={image.url!}
                      alt={image.alt || category.title}
                      fill
                      className={resolvedCardStyle === "overlay" ? "object-cover" : "object-contain"}
                      sizes={`${compact ? "(max-width: 767px) 50vw" : "(max-width: 767px) 100vw"}, (max-width: 1279px) 50vw, ${resolvedColumns === "4" ? "25vw" : resolvedColumns === "2" ? "50vw" : "33vw"}`}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/20 via-primary/10 to-surface-muted text-primary">
                      <FolderOpen className="h-16 w-16" />
                    </div>
                  )}

                  {resolvedCardStyle === "overlay" && (
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-inverse via-surface-inverse/45 to-transparent" />
                  )}

                  {resolvedCardStyle === "overlay" && (
                    <div className="absolute inset-x-0 bottom-0 p-6 text-surface-inverse-foreground md:p-8">
                      <h3 className="text-2xl font-black leading-tight md:text-3xl">
                        {category.title}
                      </h3>
                      {showDescription && category.description && (
                        <p className="mt-3 line-clamp-2 leading-6 text-surface-inverse-foreground/75">
                          {category.description}
                        </p>
                      )}
                      <div className="mt-5 flex items-center justify-between gap-4">
                        {showProductCount && (
                          <span className="inline-flex flex-wrap items-center gap-2 text-sm font-bold text-surface-inverse-foreground/80">
                            {countLabel}
                          </span>
                        )}
                        <ArrowUpRight className="ml-auto h-5 w-5 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                      </div>
                    </div>
                  )}
                </div>

                {resolvedCardStyle !== "overlay" && (
                  <div className={cn(compact ? "p-3 sm:p-5" : "p-6 md:p-7")}>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={cn("min-w-0 break-words font-bold text-current", compact ? "text-sm leading-snug sm:text-base md:text-xl" : "text-xl md:text-2xl")}>
                        {category.title}
                      </h3>
                      <ArrowUpRight className={cn("h-5 w-5 shrink-0 text-primary transition-transform group-hover:-translate-y-1 group-hover:translate-x-1", compact && "hidden sm:block")} />
                    </div>
                    {showDescription && category.description && (
                      <p className="mt-3 line-clamp-3 leading-6 text-current opacity-70">
                        {category.description}
                      </p>
                    )}
                    {showProductCount && (
                      <div className="mt-5 inline-flex flex-wrap items-center gap-2 text-sm font-bold text-primary">
                        {countLabel}
                      </div>
                    )}
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      )}
    </SectionShell>
  );
}
