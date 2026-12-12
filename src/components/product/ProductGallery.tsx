"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useUiDictionary } from "@/providers/SiteLocaleProvider";

import { showGalleryOnRight } from "@/lib/catalog/gallery-layout";
import type { Product } from "@/payload-types";
import type { ProductGalleryImage } from "@/types/product-gallery";

function focusStyle(image: ProductGalleryImage) {
  if (!image.focus) return;
  const { origin, zoom } = image.focus;
  return {
    objectFit: "cover" as const,
    objectPosition: origin,
    transformOrigin: origin,
    transform: `scale(${zoom})`,
  };
}

type ProductGalleryProps = {
  images: ProductGalleryImage[];
  productTitle?: string;
  layout?: Product["galleryLayout"];
};

export function ProductGallery({ images, productTitle, layout = "bottom" }: ProductGalleryProps) {
  const thumbnails = useRef<HTMLDivElement>(null);
  const fullscreenThumbnails = useRef<HTMLDivElement>(null);
  const dictionary = useUiDictionary();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  const safeImages = useMemo(
    () => images.filter((image) => image?.url),
    [images],
  );
  const normalizedIndex = safeImages.length
    ? currentIndex % safeImages.length
    : 0;
  const currentImage = safeImages[normalizedIndex];
  const hasMultipleImages = safeImages.length > 1;
  const hasDetailViews = safeImages.some(image => image.focus);
  const right = showGalleryOnRight(layout, safeImages.length);
  const shortColumn = right && safeImages.length < 4;

  // Move just the thumbnail strip. Keyboard and arrow navigation must not scroll the page.
  useEffect(() => {
    const strip = isFullscreenOpen ? fullscreenThumbnails.current : thumbnails.current;
    const item = strip?.children[normalizedIndex];
    if (!strip || !item) return;
    const frame = strip.getBoundingClientRect();
    const rect = item.getBoundingClientRect();
    if (rect.top < frame.top) strip.scrollTop += rect.top - frame.top;
    else if (rect.bottom > frame.bottom) strip.scrollTop += rect.bottom - frame.bottom;
    if (rect.left < frame.left) strip.scrollLeft += rect.left - frame.left;
    else if (rect.right > frame.right) strip.scrollLeft += rect.right - frame.right;
  }, [normalizedIndex, isFullscreenOpen, right, safeImages.length]);

  const goToPrevious = useCallback(() => {
    if (!safeImages.length) return;

    setCurrentIndex((previousIndex) => {
      const safeIndex = previousIndex % safeImages.length;
      return safeIndex === 0 ? safeImages.length - 1 : safeIndex - 1;
    });
  }, [safeImages.length]);

  const goToNext = useCallback(() => {
    if (!safeImages.length) return;

    setCurrentIndex((previousIndex) => {
      const safeIndex = previousIndex % safeImages.length;
      return safeIndex === safeImages.length - 1 ? 0 : safeIndex + 1;
    });
  }, [safeImages.length]);

  useEffect(() => {
    if (!isFullscreenOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsFullscreenOpen(false);
      }

      if (event.key === "ArrowLeft") {
        goToPrevious();
      }

      if (event.key === "ArrowRight") {
        goToNext();
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [goToNext, goToPrevious, isFullscreenOpen]);

  if (!safeImages.length || !currentImage) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-[var(--radius-2xl)] border border-border bg-surface-muted text-text-muted">
        {dictionary.gallery.noImage}
      </div>
    );
  }

  return (
    <>
      <div className={right
        ? "grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,4fr)_minmax(0,1fr)]"
        : "flex flex-col gap-4"}>
        <div className={cn(
          "product-media group relative overflow-hidden rounded-[var(--radius-xl)] border border-border/80",
          right && !shortColumn ? "aspect-square" : "aspect-[4/3]",
        )}>
          <button
            type="button"
            onClick={() => setIsFullscreenOpen(true)}
            className="absolute right-4 top-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-border/80 bg-surface/90 text-text-muted shadow-sm backdrop-blur transition hover:border-primary hover:text-primary"
            aria-label={dictionary.gallery.expand}
          >
            <Expand className="h-4 w-4" />
          </button>

          {hasMultipleImages && (
            <>
              <button
                type="button"
                onClick={goToPrevious}
                className="absolute left-4 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border/80 bg-surface/90 text-text-muted opacity-100 shadow-sm backdrop-blur transition md:opacity-0 hover:border-primary hover:text-primary group-hover:opacity-100 focus:opacity-100"
                aria-label={dictionary.gallery.previous}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={goToNext}
                className="absolute right-4 top-1/2 z-20 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border/80 bg-surface/90 text-text-muted opacity-100 shadow-sm backdrop-blur transition md:opacity-0 hover:border-primary hover:text-primary group-hover:opacity-100 focus:opacity-100"
                aria-label={dictionary.gallery.next}
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <Image
            src={currentImage.url}
            alt={currentImage.alt || productTitle || dictionary.gallery.productImage}
            fill
            className="object-contain"
            style={focusStyle(currentImage)}
            sizes={currentImage.focus ? "1280px" : "(max-width: 1024px) 100vw, 50vw"}
            quality={85}
            preload={normalizedIndex === 0}
          />

          {hasMultipleImages && !right && !hasDetailViews && (
            <div className="absolute bottom-4 left-1/2 z-20 -translate-x-1/2 rounded-full border border-border/70 bg-surface/90 px-3 py-1 text-xs font-bold text-text-muted shadow-sm backdrop-blur">
              {normalizedIndex + 1} / {safeImages.length}
            </div>
          )}
        </div>

        {hasMultipleImages && (
          <div className="relative min-w-0">
            <div ref={thumbnails} className={right
              ? "flex gap-2 overflow-x-auto sm:absolute sm:inset-0 sm:flex-col sm:gap-3 sm:overflow-x-hidden sm:overflow-y-auto"
              : "flex gap-2 overflow-x-auto pb-2"}>
              {safeImages.map((image, index) => (
                <button
                  key={`${image.url}-${index}`}
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  className={cn(
                    "product-media relative overflow-hidden rounded-lg transition-colors",
                    right
                      ? "aspect-square w-[calc(25%-0.375rem)] sm:aspect-auto sm:w-full"
                      : "h-16 w-20 sm:h-20 sm:w-24",
                    right && (shortColumn ? "sm:h-[calc(33.3333%-0.5rem)]" : "sm:h-[calc(25%-0.5625rem)]"),
                    right || safeImages.length > 4 ? "shrink-0" : "min-w-0",
                    normalizedIndex === index
                      ? "border-2 border-primary ring-2 ring-primary/20"
                      : "border border-border hover:border-primary/60",
                  )}
                  aria-label={image.focus?.label || `${index + 1}. ${dictionary.gallery.switchImageSuffix}`}
                  title={image.focus?.label}
                  aria-pressed={normalizedIndex === index}
                >
                  <Image
                    src={image.thumbnailUrl || image.url}
                    alt={
                      image.alt ||
                      productTitle ||
                      dictionary.gallery.productThumbnail
                    }
                    fill
                    className="object-contain"
                    style={focusStyle(image)}
                    sizes={image.focus || right ? "240px" : "96px"}
                    quality={70}
                  />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {isFullscreenOpen && (
        <div className="fixed inset-0 z-[120] flex flex-col bg-surface-inverse/95 p-4 backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 pb-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-surface-inverse-foreground">
                {currentImage.focus?.label || productTitle || dictionary.gallery.productImageTitle}
              </p>
              {hasMultipleImages && (
                <p className="text-xs text-surface-inverse-foreground/60">
                  {normalizedIndex + 1} / {safeImages.length}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => setIsFullscreenOpen(false)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-surface-inverse-foreground/15 bg-surface-inverse-foreground/10 text-surface-inverse-foreground transition hover:bg-surface-inverse-foreground hover:text-surface-inverse"
              aria-label={dictionary.gallery.close}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative mx-auto flex min-h-0 w-full max-w-7xl flex-1 items-center justify-center overflow-hidden rounded-[var(--radius-2xl)] border border-surface-inverse-foreground/10 bg-surface-inverse/60"
            style={hasDetailViews ? { containerType: "size" } : undefined}>
            {hasMultipleImages && (
              <>
                <button
                  type="button"
                  onClick={goToPrevious}
                  className="absolute left-4 top-1/2 z-20 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-surface-inverse-foreground/15 bg-surface-inverse-foreground/10 text-surface-inverse-foreground backdrop-blur transition hover:bg-surface-inverse-foreground hover:text-surface-inverse"
                  aria-label={dictionary.gallery.previous}
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <button
                  type="button"
                  onClick={goToNext}
                  className="absolute right-4 top-1/2 z-20 inline-flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-surface-inverse-foreground/15 bg-surface-inverse-foreground/10 text-surface-inverse-foreground backdrop-blur transition hover:bg-surface-inverse-foreground hover:text-surface-inverse"
                  aria-label={dictionary.gallery.next}
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}

            <div className={currentImage.focus
              ? "relative size-[min(100cqw,100cqh)] overflow-hidden"
              : "absolute inset-0"}>
              <Image
                src={currentImage.url}
                alt={currentImage.alt || productTitle || dictionary.gallery.productImage}
                fill
                className={currentImage.focus ? "" : "object-contain p-4 md:p-8"}
                style={focusStyle(currentImage)}
                sizes={currentImage.focus ? "1280px" : "100vw"}
                quality={85}
              />
            </div>
          </div>

          {hasMultipleImages && (
            <div ref={fullscreenThumbnails} className={cn("mx-auto mt-4 flex w-full max-w-7xl gap-2 overflow-x-auto pb-1",
              hasDetailViews && "justify-center"
            )}>
              {safeImages.map((image, index) => (
                <button
                  key={`fullscreen-${image.url}-${index}`}
                  type="button"
                  onClick={() => setCurrentIndex(index)}
                  aria-pressed={normalizedIndex === index}
                  className={cn(
                    "relative overflow-hidden rounded-[var(--radius)] bg-surface-inverse-foreground/10 transition",
                    hasDetailViews ? "aspect-square w-16" : "size-16 shrink-0",
                    normalizedIndex === index
                      ? "border-2 border-primary"
                      : "border border-surface-inverse-foreground/15 opacity-70 hover:opacity-100",
                  )}
                  aria-label={image.focus?.label || `${index + 1}. ${dictionary.gallery.switchImageSuffix}`}
                >
                  <Image
                    src={image.thumbnailUrl || image.url}
                    alt={
                      image.alt ||
                      productTitle ||
                      dictionary.gallery.productThumbnail
                    }
                    fill
                    className={image.focus ? "" : "object-contain p-1"}
                    style={focusStyle(image)}
                    sizes={image.focus ? "160px" : "64px"}
                    quality={70}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
}
