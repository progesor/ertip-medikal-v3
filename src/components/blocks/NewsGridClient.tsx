"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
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
    locale === "en"
      ? {
          filter: "Filter:",
          all: "All",
          empty: "No news was found in this category.",
          clear: "Clear Filters",
          read: "Read News",
        }
      : {
          filter: "Filtrele:",
          all: "Tümü",
          empty: "Bu kategoriye ait bir haber bulunamadı.",
          clear: "Filtreleri Temizle",
          read: "Haberi Oku",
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
            ).toLocaleDateString(locale === "en" ? "en-US" : "tr-TR", {
              year: "numeric",
              month: "long",
              day: "numeric",
            });
            const categoryTitle =
              typeof item.category === "object" ? item.category?.title : null;
            const newsHref = getNewsPath(locale, item.slug || String(item.id));

            return (
              <Card
                key={item.id}
                className="group overflow-hidden rounded-2xl border-0 bg-surface shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 flex flex-col motion-reduce:transform-none"
              >
                <Link
                  href={newsHref}
                  className="relative block aspect-[16/9] overflow-hidden"
                >
                  <Image
                    src={imageUrl}
                    alt={item.title}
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
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-inverse/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </Link>

                <CardContent className="flex flex-grow flex-col p-5 md:p-7">
                  <div className="flex items-center gap-2 text-sm text-text-muted mb-4 font-bold">
                    <CalendarDays className="w-4 h-4 text-primary" />
                    <time dateTime={item.publishedDate}>{formattedDate}</time>
                  </div>
                  <Heading className="mb-4 text-xl font-bold leading-snug transition-colors group-hover:text-primary">
                    <Link href={newsHref}>{item.title}</Link>
                  </Heading>
                  {item.excerpt && (
                    <p className="text-text-muted line-clamp-2 mb-8 text-base leading-relaxed flex-grow">
                      {item.excerpt}
                    </p>
                  )}
                  <Link
                    href={newsHref}
                    aria-label={`${labels.read} – ${item.title}`}
                    className="inline-flex items-center text-primary font-black text-sm group/btn mt-auto uppercase tracking-wide"
                  >
                    {labels.read}
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
