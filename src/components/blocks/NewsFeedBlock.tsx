import { storefrontText } from "@/lib/i18n/storefrontText";
import { getResolvedUiDictionary } from "@/lib/i18n/resolvedUiDictionary";
import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getNewsPath } from "@/lib/i18n/routing";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import { NewsGridClient } from "@/components/blocks/NewsGridClient";
import { getRequestLocale } from "@/lib/i18n/requestLocale";

export async function NewsFeedBlock({
  title,
  description,
  limit = 20,
  showFilters = true,
  isHome = false,
}: any) {
  const [payload, locale] = await Promise.all([
    getPayload({ config: configPromise }),
    getRequestLocale(),
  ]);

  const [{ showcase }, { docs: categories }, { docs: news }] = await Promise.all([
    getResolvedUiDictionary(locale),
    payload.find({
      collection: "news-categories",
      locale,
      fallbackLocale: false,
      where: { slug: { exists: true } },
      limit: 50,
    }),
    payload.find({
      collection: "news",
      locale,
      fallbackLocale: false,
      where: {
        _status: { equals: "published" },
        ...(isHome && { hideFromHomepage: { not_equals: true } }),
        slug: { exists: true },
      },
      sort: "-publishedDate",
      limit: isHome ? limit : 0,
      pagination: isHome,
      depth: 1,
      select: { title: true, slug: true, excerpt: true, publishedDate: true, image: true, category: true },
      populate: {
        // Payload resolves an upload's URL from its filename during afterRead.
        media: { filename: true, url: true },
        "news-categories": { title: true },
      },
    }),
  ]);

  const last = news[0]?.publishedDate;
  const archive = !last || Date.parse(last) < Date.UTC(2024, 0, 1);
  if (isHome && !news.length) return null;
  if (isHome && archive) return (
    <div className="border-y border-surface-inverse-foreground/15 bg-surface-inverse text-surface-inverse-foreground">
      <Link href={getNewsPath(locale)} className="container mx-auto flex min-h-12 max-w-7xl items-center justify-between gap-4 px-5 py-3 text-sm font-medium hover:underline sm:px-6">
        {showcase.archiveLink}
        <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
      </Link>
    </div>
  );
  const Heading = isHome ? "h2" : "h1";
  const groups = new Set(news.map(item => typeof item.category === "object" ? item.category?.id : item.category));
  return (
    <section className="py-12 md:py-16 bg-background relative">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="max-w-3xl mx-auto text-center mb-8 space-y-4">
          <Heading className="text-3xl md:text-4xl font-extrabold tracking-tight text-text-main">
            {isHome ? title : storefrontText(locale, "Haberler ve etkinlikler", "News and events")}
          </Heading>
          {!isHome && archive && <p className="text-text-muted">{storefrontText(locale, "Kongre ve etkinlik arşivi", "Congress and event archive")}</p>}
          {description && !archive && (
            <p className="text-lg text-text-muted">{description}</p>
          )}
        </div>

        <NewsGridClient
          isHome={isHome}
          initialNews={news}
          categories={categories.filter(category => groups.has(category.id))}
          showFilters={showFilters}
          locale={locale}
        />
        {isHome && (
          <div className="mt-8 text-center">
            <Link href={getNewsPath(locale)} className="inline-flex items-center gap-2 rounded-lg px-3 py-2 font-semibold text-primary hover:underline">
              {showcase.allNews}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
