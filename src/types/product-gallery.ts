export type ProductGalleryImage = {
  url: string;
  alt?: string;
  thumbnailUrl?: string;
  focus?: {
    label: string;
    origin: string;
    zoom: number;
  };
};
