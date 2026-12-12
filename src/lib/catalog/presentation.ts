import { publicPhoto } from "./product-media";
import type { Product } from "@/payload-types";

export function publicDocuments(docs: Product["publicDocs"]) {
  return (docs ?? []).flatMap(({ id, label, file }) => {
    if (typeof file !== "object" || !file?.url || !label.trim() ||
      /^ddd$/i.test(label.trim()) || /estoria.*ekstre/i.test(file.filename ?? file.url)) return [];
    return [{ id, label, file: { url: file.url } }];
  });
}

export function productSchema(product: Product, url: string, restricted?: ReadonlySet<string>) {
  const image = publicPhoto(product.mainImage, restricted)?.url;
  const available = !product.variants?.length || product.variants.some(row => row.isActive !== false);
  // Manufacturer RFQs have no advertised price. Publish availability without inventing a price.
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.shortDescription || undefined,
    url,
    image: image ? new URL(image, url).href : undefined,
    sku: product.sku?.trim() || undefined,
    ...(available && { offers: {
      "@type": "Offer", availability: "https://schema.org/InStock", url,
    } }),
  }).replace(/</g, "\\u003c");
}
