import Image from "next/image";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import type { Product } from "@/payload-types";
import { publicPhoto } from "@/lib/catalog/product-media";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";

type Guide = NonNullable<Product["visualGuides"]>[number];

export async function VisualGuide({ block }: { block: Guide }) {
  if (block.enabled === false || !block.title?.trim() || typeof block.image !== "object" || !block.image) return null;
  const { ids } = await getProtectedMediaSnapshot(await getPayload({ config: configPromise }));
  const desktop = publicPhoto(block.image, ids);
  if (!desktop) return null;
  const mobile = typeof block.mobileImage === "object" && block.mobileImage;
  const narrow = mobile && publicPhoto(mobile, ids);
  return (
    <section className="container mx-auto max-w-5xl px-4 py-6 md:py-9">
      <h2 className="text-balance text-2xl font-bold tracking-tight text-text-main">{block.title}</h2>
      {block.description && <p className="mt-2 max-w-prose whitespace-pre-line leading-relaxed text-text-muted">{block.description}</p>}
      <picture className="mt-5 block overflow-hidden rounded-2xl">
        {narrow && mobile && <source media="(max-width: 639px)" srcSet={narrow.url}
          width={mobile.width || undefined} height={mobile.height || undefined} />}
        <Image src={desktop.url} alt={desktop.alt || block.title} width={block.image.width || 1280}
          height={block.image.height || 720} sizes="(min-width: 1024px) 992px, 100vw" className="h-auto w-full" />
      </picture>
    </section>
  );
}
