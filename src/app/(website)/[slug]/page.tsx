import { storefrontText } from "@/lib/i18n/storefrontText";
import { cache } from "react";
import { pageRelations } from "@/lib/catalog/page-relations";
import type { SiteLocale } from "@/lib/i18n/config";
import { publicMetadata } from "@/lib/seo/metadata";
import { cmsShareImage } from "@/lib/catalog/share-image";
import { recordAlternates } from "@/lib/i18n/metadata";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { RenderBlocks } from "@/components/blocks/RenderBlocks";
import { getRequestLocale } from "@/lib/i18n/requestLocale";

export const dynamic = "force-dynamic";

type Args = {
  searchParams: Promise<{ view?: string | string[] }>;
  params: Promise<{
    slug: string;
  }>;
};

const loadPage = cache(async (locale: SiteLocale, slug: string) => {
  const payload = await getPayload({ config: configPromise });

  const { docs } = await payload.find({
    collection: "pages",
    locale,
    fallbackLocale: false,
    where: {
      slug: { equals: slug },
      _status: { equals: "published" },
    },
    limit: 1,
    depth: 2,
    populate: pageRelations,
  });

  const page = docs[0];
  return { payload, page };
});

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  if (slug.toLowerCase() === "test") notFound();
  const { payload, page } = await loadPage(locale, slug);
  if (!page) {
    return { title: storefrontText(locale, "Sayfa Bulunamadı", "Page Not Found") };
  }

  const manualMeta = page.meta || {};
  const finalTitle = manualMeta.title || page.title;
  const finalDesc =
    manualMeta.description ||
    (locale === "pt-br" ? `Informações institucionais da Ertıp Medical · ${page.title}.` : locale === "es" ? `Información corporativa de Ertıp Medical · ${page.title}.` : locale === "en"
      ? `Ertıp Medical corporate information: ${page.title}.`
      : `Ertıp Medikal kurumsal bilgi: ${page.title}.`);
  const ogImage = await cmsShareImage(locale, manualMeta.image);

  return publicMetadata({
    locale, title: finalTitle, description: finalDesc, image: ogImage,
    alternates: await recordAlternates(payload, "pages", locale, page.id, slug),
    keywords: manualMeta.keywords,
  });
}

export default async function DynamicPage({ params, searchParams }: Args) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  if (slug.toLowerCase() === "test") notFound();
  const { page } = await loadPage(locale, slug);

  if (!page) {
    return notFound();
  }

  const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.NEXT_PUBLIC_SERVER_URL?.trim())?.replace(/\/$/, "");
  const previewStandard = site === "https://ertip.progesor.net" && (await searchParams).view === "standard";
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <RenderBlocks
        blocks={page.layout}
        context={{
          pageTitle: page.title,
          pageDesign: previewStandard ? "standard" : page.pageDesign,
          pageSlug: page.slug || slug,
          isHome: false,
        }}
      />
    </div>
  );
}
