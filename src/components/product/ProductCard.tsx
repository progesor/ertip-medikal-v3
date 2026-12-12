import { getPayload } from "payload";
import configPromise from "@payload-config";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { optionPreview } from "@/lib/catalog/option-preview";
import { publicPhoto } from "@/lib/catalog/product-media";
import { studioImages } from "@/lib/catalog/showroom";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Package } from "lucide-react";
import { getProductsPath } from "@/lib/i18n/routing";
import type { SiteLocale } from "@/lib/i18n/config";
import { catalogSelection, dimensionLabel, withParams } from "@/lib/catalog/selection";
import { catalogLabel } from "@/lib/i18n/catalogLabels";
import type { ProductCardData } from "@/types/product-presentation";

export async function ProductCard({
  product,
  locale,
  query = "",
}: {
  query?: string;
  product: ProductCardData;
  locale: SiteLocale;
}) {
  const { matches, matched, params } = catalogSelection(product, query);
  const [option, [studio]] = await Promise.all([
    optionPreview(product, matched, locale), studioImages(product.slug, product.title),
  ]);
  const cover = product.catalogImage
    ? publicPhoto(product.catalogImage, (await getProtectedMediaSnapshot(await getPayload({ config: configPromise }))).ids)
    : undefined;
  const media = option ?? cover ?? studio ?? (typeof product.mainImage === "object" ? product.mainImage : null);
  const variantCount =
    product.variants?.filter((variant) => variant.isActive !== false).length ||
    0;

  const isPunch = product.slug.includes("-fue-punch");
  const features = isPunch ? undefined : product.attributes?.slice(0, 2).map(attr => {
    const values = attr.values.split("-").map(v => v.trim()).filter(Boolean);
    const units = dimensionLabel(attr.name, values);
    const range = values.length <= 2 ? values.map(value => catalogLabel(value, locale)).join(" / ") :
      values.every(value => /^\d+([.,]\d+)?$/.test(value)) ?
        [values[0], values.at(-1)].join(" – ") : values.length + (locale === "en" ? " options" : " seçenek");
    return catalogLabel(attr.name, locale) + units + " · " + range;
  });
  return (
    <Link
      href={withParams(getProductsPath(locale, product.slug), params)}
      prefetch={false}
      className="group flex min-w-0 flex-col overflow-hidden rounded-[var(--radius-xl)] border border-border/80 bg-surface shadow-sm transition duration-200 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <div className="product-media relative aspect-[3/2] overflow-hidden border-b border-border/60">
        {media?.url ? (
          <Image
            src={media.url}
            alt=""
            fill
            className="object-contain"
            sizes="(max-width: 639px) calc(50vw - 24px), (max-width: 1023px) calc(50vw - 32px), (max-width: 1279px) 34vw, 310px"
            quality={80}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-text-muted">
            <Package className="size-10" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-5">
        {matches.length > 0 && (
          <span className="break-words text-xs font-semibold text-primary">
            {matches[0].sku} · {matched ? catalogLabel(matched.title || "", locale)
              : locale === "en" ? "Select an option" : "Seçenekleri karşılaştır"}
          </span>
        )}
        {(product.sku || variantCount > 1) && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-text-muted sm:text-xs">
            {product.sku && (
              <span className="break-all font-mono">{product.sku}</span>
            )}
            {variantCount > 1 && (
              <span>
                {`${variantCount} ${locale === "en" ? "options" : "seçenek"}`}
              </span>
            )}
          </div>
        )}
        <h3 className="text-sm font-semibold leading-snug text-text-main transition-colors group-hover:text-primary sm:text-base">
          {product.title}
        </h3>
        {features?.length && !matched ? (
          <div className="hidden text-sm leading-relaxed text-text-muted sm:block">
            {features.map(s => <div key={s} className="line-clamp-1">{s}</div>)}
          </div>
        ) : !isPunch && product.shortDescription && !matched && !matches.length && (
          <p className="hidden text-sm leading-relaxed text-text-muted sm:line-clamp-2">
            {product.shortDescription}
          </p>
        )}
        <span className="mt-auto flex items-center justify-between gap-2 pt-3 text-xs font-semibold text-primary sm:text-sm">
          {locale === "en" ? "View product" : "Ürünü incele"}
          <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
