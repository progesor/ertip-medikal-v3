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

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  if (slug.toLowerCase() === "test") notFound();
  const payload = await getPayload({ config: configPromise });

  const { docs } = await payload.find({
    collection: "pages",
    locale,
    fallbackLocale: false,
    where: { slug: { equals: slug }, _status: { equals: "published" } },
    limit: 1,
  });

  const page = docs[0];
  if (!page) {
    return { title: locale === "en" ? "Page Not Found" : "Sayfa Bulunamadı" };
  }

  const manualMeta = page.meta || {};
  const finalTitle = manualMeta.title || page.title;
  const finalDesc =
    manualMeta.description ||
    (locale === "en"
      ? `Ertip Medical corporate information: ${page.title}.`
      : `Ertip Medikal kurumsal bilgi: ${page.title}.`);
  const ogImage =
    typeof manualMeta.image === "object" && manualMeta.image?.url
      ? manualMeta.image.url
      : "/og-image.jpg";

  return {
    alternates: await recordAlternates(payload, "pages", locale, page.id, slug),
    title: finalTitle,
    description: finalDesc,
    keywords: manualMeta.keywords || "",
    openGraph: {
      title: finalTitle,
      description: finalDesc,
      images: [ogImage],
      type: "website",
    },
  };
}

export default async function DynamicPage({ params, searchParams }: Args) {
  const [{ slug }, locale] = await Promise.all([params, getRequestLocale()]);
  if (slug.toLowerCase() === "test") notFound();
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
  });

  const page = docs[0];

  if (!page) {
    return notFound();
  }

  const site = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || process.env.NEXT_PUBLIC_SERVER_URL?.trim())?.replace(/\/$/, "");
  const previewStandard = site === "https://ertip.progesor.net" && (await searchParams).view === "standard";
  const blocks = [...(page.layout ?? [])];
  // On the contact page, lead with a way to reach the team before the map.
  if (slug === "contact" && blocks[0]?.blockType === "location" && blocks[1]?.blockType === "contactForm") {
    blocks.unshift(...blocks.splice(1,1));
  }
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <RenderBlocks
        blocks={blocks}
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
