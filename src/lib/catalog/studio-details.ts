import type { Product } from "@/payload-types";
import type { ProductGalleryImage } from "@/types/product-gallery";

type Row = NonNullable<Product["studioDetails"]>[number];
type Image = Pick<ProductGalleryImage, "url" | "alt">;

function percent(value: number | null | undefined) {
  return Number.isFinite(value) ? Math.max(0, Math.min(100, Number(value))) : 50;
}

// A dedicated photo can stand alone. A row without an upload is a crop of
// the CMS main image and is useful only if magnification is specified.
export function studioDetails(
  rows: Product["studioDetails"],
  main: Image | undefined,
  resolve: (value: Row["image"]) => Image | undefined,
): ProductGalleryImage[] {
  return (rows ?? []).flatMap((row): ProductGalleryImage[] => {
    const zoom = Math.min(5, Math.max(1, Number(row.zoom) || 1));
    const photo = row.image != null ? resolve(row.image) : zoom > 1 ? main : undefined;
    if (!photo) return [];
    const label = row.label?.trim() || photo.alt;
    return [{
      ...photo,
      alt: label,
      label,
      ...(zoom > 1 && {
        focus: { origin: `${percent(row.focusX)}% ${percent(row.focusY)}%`, zoom },
      }),
    }];
  });
}
