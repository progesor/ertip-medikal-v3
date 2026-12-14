import { storefrontText } from "@/lib/i18n/storefrontText";
import Image, { getImageProps } from "next/image";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import type { Product } from "@/payload-types";
import deliveryURL from "@/lib/imageOptimization/url";
import { Maximize2 } from "lucide-react";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { publicPhoto } from "@/lib/catalog/product-media";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";

type Guide = NonNullable<Product["visualGuides"]>[number];

export async function VisualGuide({ block }: { block: Guide }) {
  if (block.enabled === false || !block.title?.trim() || typeof block.image !== "object" || !block.image) return null;
  const { ids } = await getProtectedMediaSnapshot(await getPayload({ config: configPromise }));
  const desktop = publicPhoto(block.image, ids);
  if (!desktop) return null;
  const locale = await getRequestLocale();
  const phonePhoto = publicPhoto(block.mobileImage, ids);
  const mobile = phonePhoto && typeof block.mobileImage === "object" && block.mobileImage
    ? block.mobileImage : block.image;
  const narrow = phonePhoto || desktop;
  // Diagrams often have small, embedded labels. Avoid the thumbnail profile
  // on low-density phones even if the source is shared with the desktop view.
  const phone = getImageProps({
    loader: args => deliveryURL({ ...args, minimum: "card" }),
    src: narrow.url, alt: narrow.alt || block.title,
    width: mobile.width || 640, height: mobile.height || 960,
    sizes: "calc(100vw - 32px)",
  }).props;
  return (
    <section className="container mx-auto max-w-5xl px-4 py-6 md:py-9">
      <h2 className="text-balance text-2xl font-bold tracking-tight text-text-main">{block.title}</h2>
      {block.description && <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed text-text-muted">{block.description}</p>}
      <picture className="mt-5 block overflow-hidden rounded-2xl">
        <source media="(max-width: 639px)" srcSet={phone.srcSet || phone.src}
          sizes={phone.sizes} width={phone.width} height={phone.height} />
        <Image src={desktop.url} alt={desktop.alt || block.title} width={block.image.width || 1280}
          height={block.image.height || 720} sizes="(min-width: 1024px) 992px, calc(100vw - 32px)" className="h-auto w-full" />
      </picture>
      <a href={deliveryURL({ src: desktop.url, width: 3840 })} target="_blank" rel="noopener noreferrer"
        className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
        <Maximize2 className="size-4" aria-hidden />
        {storefrontText(locale, "Büyük görseli yeni sekmede aç", "Open large image in new tab")}
      </a>
    </section>
  );
}
