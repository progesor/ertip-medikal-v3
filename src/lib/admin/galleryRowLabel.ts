import type { Media } from "@/payload-types";

type GalleryImage = number | Partial<Pick<Media, "alt" | "filename">> | null | undefined;

export function galleryRowLabel(image: GalleryImage, rowNumber = 0): string {
  // Payload clears the relation before a replacement is selected.
  if (image && typeof image === "object") {
    for (const label of [image.alt, image.filename]) {
      if (typeof label === "string" && label.trim()) return label.trim();
    }
  }
  return `Galeri görseli ${rowNumber + 1}`;
}
