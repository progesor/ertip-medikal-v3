import type { Product } from "@/payload-types";

// Count the views customers can actually open, after filtering and deduplication.
// A close-up of a selected finish is a separate view even when it reuses a URL.
export function showGalleryOnRight(layout: Product["galleryLayout"], viewCount: number) {
  if (viewCount < 2 || layout === "bottom") return false;
  return layout === "right" || viewCount >= 3;
}
