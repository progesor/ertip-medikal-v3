import { JsonLd } from "@/components/seo/JsonLd";
import { pageRelations } from "@/lib/catalog/page-relations";
import { publicMetadata } from "@/lib/seo/metadata";
import { homeSchema } from "@/lib/seo/structured-data";
import { getSiteSettings } from "@/lib/i18n/publicFooter";
import { serverEnv } from "@/lib/config/env";
import { publicPhoto } from "@/lib/catalog/product-media";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { cmsShareImage } from "@/lib/catalog/share-image";
import { alternates } from "@/lib/i18n/metadata";
import { cache } from "react";
import type { SiteLocale } from "@/lib/i18n/config";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RenderBlocks } from "@/components/blocks/RenderBlocks";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getHomePath } from "@/lib/i18n/routing";

export const dynamic = "force-dynamic";

const homeMetadata = {
  en: {
    title: "Ertıp Medical | Hair Transplant Instruments and Clinical Equipment",
    description:
      "Explore hair transplant instruments, FUE micromotors and clinic equipment from Ertıp Medical.",
  },
  "pt-br": {
    title: "Ertıp Medical | Instrumentos para transplante capilar",
    description: "Conheça os instrumentos para transplante capilar, micromotores FUE e equipamentos clínicos da Ertıp Medical.",
  },
  es: {
    title: "Ertıp Medical | Instrumental para trasplante capilar",
    description: "Descubra los instrumentos para trasplante capilar, micromotores FUE y equipos clínicos de Ertıp Medical.",
  },
  tr: {
    title: "Ertıp Medikal | Saç Ekim Aletleri ve Klinik Ekipmanları",
    description:
      "Ertıp Medikal saç ekim aletlerini, FUE mikromotorlarını ve klinik ekipmanlarını inceleyin.",
  },
} as const;

const loadHomePage = cache(async (locale: SiteLocale) => {
  const payload = await getPayload({ config: configPromise });
  const { docs } = await payload.find({
    collection: "pages",
    locale,
    fallbackLocale: false,
    where: { slug: { equals: "home" }, _status: { equals: "published" } },
    limit: 1,
    depth: 2,
    populate: pageRelations,
  });

  return docs[0];
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const page = await loadHomePage(locale);
  return publicMetadata({
    locale,
    title: page?.meta?.title?.trim() || homeMetadata[locale].title,
    description: page?.meta?.description?.trim() || homeMetadata[locale].description,
    keywords: page?.meta?.keywords,
    alternates: alternates(locale, getHomePath),
    image: await cmsShareImage(locale),
  });
}

export default async function HomePage() {
  const locale = await getRequestLocale();
  const homePage = await loadHomePage(locale);

  // M10.1 intentionally created only Turkish locale rows. Until the English
  // homepage is authored, keep public traffic on a complete locale instead of
  // silently mixing Turkish fields into an English page.
  if (!homePage && locale === "en") {
    redirect(getHomePath("tr"));
  }

  if (!homePage) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center bg-background p-10 text-center">
        <h1 className="mb-4 text-2xl font-bold text-text-main/70">
          Anasayfa Yapılandırılmadı
        </h1>
        <p className="text-text-muted">
          Lütfen Payload CMS üzerinden &apos;home&apos; slug değerine sahip bir
          sayfa oluşturun ve bloklarınızı ekleyin.
        </p>
      </div>
    );
  }

  const [settings, { ids }] = await Promise.all([
    getSiteSettings(locale),
    getProtectedMediaSnapshot(await getPayload({ config: configPromise })),
  ]);
  const logo = publicPhoto(settings.general?.siteLogo, ids)?.url;
  return (
    <div className="flex flex-col bg-background">
      <JsonLd data={homeSchema(serverEnv.publicSiteUrl, locale, {
        logo, contact: settings.contact, social: settings.socialMedia,
      })} />
      <RenderBlocks blocks={homePage.layout} context={{ pageTitle: homePage.title, pageSlug: homePage.slug || "home", isHome: true }} />
    </div>
  );
}
