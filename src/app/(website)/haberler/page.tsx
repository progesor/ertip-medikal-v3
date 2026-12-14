import { storefrontText } from "@/lib/i18n/storefrontText";
import { publicMetadata } from "@/lib/seo/metadata";
import { pageRelations } from "@/lib/catalog/page-relations";
import { cmsShareImage } from "@/lib/catalog/share-image";
import { alternates } from "@/lib/i18n/metadata";
import { getNewsPath } from "@/lib/i18n/routing";
import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import { RenderBlocks } from "@/components/blocks/RenderBlocks";
import type { SiteLocale } from "@/lib/i18n/config";
import type { Metadata } from "next";
import { NewsFeedBlock } from "@/components/blocks/NewsFeedBlock";
import { getRequestLocale } from "@/lib/i18n/requestLocale";

export const dynamic = "force-dynamic";

const loadNewsPage = cache(async (locale: SiteLocale) => {
  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: "pages", locale, fallbackLocale: false, depth: 2, limit: 1,
    populate: pageRelations,
    where: { slug: { in: ["news", "haberler"] }, _status: { equals: "published" } },
  });
  return docs[0];
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();

  const page = await loadNewsPage(locale);
  const title = page?.meta?.title || page?.title || (storefrontText(locale, "Haberler ve etkinlikler", "News and events"));
  const description = page?.meta?.description?.trim() || (storefrontText(locale, "Ertıp Medikal’in ürün haberlerini ve duyurularını okuyun. Katıldığımız saç ekimi kongrelerini ve fuarları inceleyin.", "Explore Ertıp Medical’s product news and announcements, along with the exhibitions and hair transplant congresses we have attended."));
  return publicMetadata({
    locale, title, description, keywords: page?.meta?.keywords,
    alternates: alternates(locale, getNewsPath),
    image: await cmsShareImage(locale, page?.meta?.image),
  });
}

export default async function NewsPage() {
  const locale = await getRequestLocale();

  const page = await loadNewsPage(locale);
  if (page?.layout?.length) {
    return <RenderBlocks blocks={page.layout} context={{ pageTitle: page.title, pageSlug: page.slug || "news", isHome: false }} />;
  }

  return (
    <div className="min-h-screen bg-background">
      <NewsFeedBlock
        title={storefrontText(locale, "Haberler ve Gelişmeler", "News & Updates")}
        description={
          storefrontText(locale, "Ertıp Medikal'in güncel duyurularını, etkinliklerini ve sektörel gelişmeleri takip edin.", "Follow Ertıp Medical's latest announcements, events and industry developments.")
        }
        limit={50}
        showFilters
      />
    </div>
  );
}
