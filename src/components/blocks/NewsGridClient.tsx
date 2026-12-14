"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, ArrowRight, SlidersHorizontal } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";
import { getNewsPath } from "@/lib/i18n/routing";

type NewsGridClientProps = {
  initialNews: any[];
  categories: any[];
  showFilters?: boolean;
  locale: SiteLocale;
  isHome?: boolean;
};

export function NewsGridClient({
  initialNews,
  categories,
  showFilters,
  locale,
  isHome,
}: NewsGridClientProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const Heading = isHome ? "h3" : "h2";
  const labels =
    {
          filter: storefrontText(locale, "Filtrele:", "Filter:"),
          all: storefrontText(locale, "Tümü", "All"),
          empty: storefrontText(locale, "Bu kategoriye ait bir haber bulunamadı.", "No news was found in this category."),
          clear: storefrontText(locale, "Filtreleri Temizle", "Clear Filters"),
          read: storefrontText(locale, "Haberi Oku", "Read News"),
        };

  const filteredNews = activeCategory
    ? initialNews.filter((item: any) => {
        const categoryId =
          typeof item.category === "object" ? item.category?.id : item.category;
        return String(categoryId) === activeCategory;
      })
    : initialNews;

  return (
    <div>
      {showFilters && categories?.length > 0 && (
        <div role="group" aria-label={labels.filter}
          className="mb-8 flex flex-wrap items-center justify-center gap-1 rounded-xl border border-border bg-surface-muted p-1 sm:mb-10 sm:gap-2 sm:p-2">
          <span aria-hidden className="mr-2 hidden items-center gap-2 text-sm font-semibold text-text-muted sm:flex">
            <SlidersHorizontal className="size-4" /> {labels.filter}
          </span>
          {[{ id: null, title: labels.all }, ...categories].map((category) => {
            const id = category.id == null ? null : String(category.id);
            return (
              <button
                type="button"
                key={id ?? "all"}
                aria-pressed={activeCategory === id}
                onClick={() => setActiveCategory(id)}
                className={`min-h-11 flex-auto rounded-lg px-2 text-sm font-semibold transition-colors sm:flex-none sm:px-5 ${
                  activeCategory === id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-text-muted hover:bg-surface hover:text-text-main"
                }`}
              >
                {category.title}
              </button>
            );
          })}
        </div>
      )}

      {filteredNews.length === 0 ? (
        <div className="text-center py-24 bg-surface-muted rounded-3xl border border-dashed border-border">
          <p className="text-xl text-text-muted font-medium mb-4">
            {labels.empty}
          </p>
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="text-primary hover:underline font-bold"
          >
            {labels.clear}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredNews.map((item: any) => {
            const imageUrl =
              typeof item.image === "object" && item.image?.url
                ? item.image.url
                : "/placeholder.jpg";
            const formattedDate = new Date(
              item.publishedDate,
            ).toLocaleDateString(locale === "en" ? "en-US" : locale, {
              year: "numeric",
              month: "long",
              day: "numeric",
            });
            const categoryTitle =
              typeof item.category === "object" ? item.category?.title : null;
            const newsHref = getNewsPath(locale, item.slug || String(item.id));

            return (
              <Link
                key={item.id}
                href={newsHref}
                prefetch={false}
                aria-label={item.title}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image
                    src={imageUrl}
                    alt=""
                    fill
                    className="object-contain bg-surface-muted"
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    quality={75}
                  />
                  {categoryTitle && (
                    <div className="absolute top-4 left-4 z-10">
                      <Badge className="bg-surface/90 text-primary hover:bg-surface backdrop-blur-sm shadow-sm font-bold px-3 py-1.5">
                        {categoryTitle}
                      </Badge>
                    </div>
                  )}
                </div>

                <CardContent className="flex flex-grow flex-col p-5 md:p-7">
                  <div className="flex items-center gap-2 text-sm text-text-muted mb-4 font-bold">
                    <CalendarDays className="w-4 h-4 text-primary" />
                    <time dateTime={item.publishedDate}>{formattedDate}</time>
                  </div>
                  <Heading className="mb-4 text-xl font-bold leading-snug transition-colors group-hover:text-primary">
                    {item.title}
                  </Heading>
                  {item.excerpt && (
                    <p className="text-text-muted line-clamp-2 mb-8 text-base leading-relaxed flex-grow">
                      {item.excerpt}
                    </p>
                  )}
                  <span className="mt-auto inline-flex items-center text-sm font-semibold text-primary">
                    {labels.read}
                    <ArrowRight aria-hidden className="ml-2 size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
                  </span>
                </CardContent>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
