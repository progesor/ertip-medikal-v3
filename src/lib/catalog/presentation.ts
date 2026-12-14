import { serializeSchema } from "../seo/structured-data";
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
  return serializeSchema({
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.shortDescription || undefined,
    url,
    "@id": url + "#product",
    category: product.category?.flatMap(c => typeof c === "object" && c.title ? [c.title] : []),
    additionalProperty: product.specs?.flatMap(spec => spec.key?.trim() && spec.value?.trim()
      ? [{ "@type": "PropertyValue", name: spec.key.trim(), value: spec.value.trim() }]
      : []),
    image: image ? new URL(image, url).href : undefined,
    sku: product.sku?.trim() || undefined,
    ...(available && { offers: {
      "@type": "Offer", availability: "https://schema.org/InStock", url,
    } }),
  });
}
