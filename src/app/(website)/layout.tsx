import { localeInfo } from "@/lib/i18n/config";
import { siteName } from "@/lib/seo/metadata";
import { cmsShareImage } from "@/lib/catalog/share-image";
import { headers } from "next/headers";
import { PreviewVitals } from "@/components/layout/PreviewVitals";
import "@/styles/globals.css";
import { Inter } from "next/font/google";
import Script from "next/script";
import React from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import type { Metadata } from "next";
import { CartProvider } from "@/providers/CartProvider";
import { SiteLocaleProvider } from "@/providers/SiteLocaleProvider";
import { FloatingActionButton } from "@/components/layout/FloatingActionButton";

import { getPayload } from "payload";
import configPromise from "@payload-config";
import { getThemeSettings } from "@/lib/catalog/theme-settings";
import { themePalettes, radiusConfig } from "@/lib/themeConfig";
import { serverEnv } from "@/lib/config/env";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getResolvedUiDictionary } from "@/lib/i18n/resolvedUiDictionary";

const inter = Inter({ subsets: ["latin"] });

const shellMetadata = {
  en: {
    title: "Ertıp Medical | Innovative Medical Solutions",
    description:
      "Innovative medical devices and professional solutions backed by Ertıp Medical's long-standing industry experience.",
    openGraphLocale: "en_US",
  },
  "pt-br": {
    title: "Ertıp Medical | Instrumentos para transplante capilar",
    description: "Conheça os instrumentos para transplante capilar, micromotores FUE e equipamentos clínicos da Ertıp Medical.",
    openGraphLocale: "pt_BR",
  },
  es: {
    title: "Ertıp Medical | Instrumental para trasplante capilar",
    description: "Descubra los instrumentos para trasplante capilar, micromotores FUE y equipos clínicos de Ertıp Medical.",
    openGraphLocale: "es_ES",
  },
  tr: {
    title: "Ertıp Medikal | Yenilikçi Medikal Çözümler",
    description:
      "Ertıp Medikal’in saç ekim aletlerini, mikromotorlarını ve klinik ekipmanlarını inceleyin. Teknik özelliklere ulaşın ve teklif isteyin.",
    openGraphLocale: "tr_TR",
  },
} as const;

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const localized = shellMetadata[locale];

  return {
    metadataBase: new URL(serverEnv.publicSiteUrl),
    title: {
      default: localized.title,
      template: `%s | ${siteName(locale)}`,
    },
    description: localized.description,
    icons: {
      icon: "/api/site-icon",
      shortcut: "/api/site-icon",
      apple: "/api/site-icon",
    },
    openGraph: {
      type: "website",
      locale: localized.openGraphLocale,
      siteName: siteName(locale),
      images: [await cmsShareImage(locale)],
    },
    twitter: {
      card: "summary_large_image",
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Resolve request headers before opening a database connection: build-time
  // prerendering must stop here when no incoming request is available.
  const locale = await getRequestLocale();
  const payload = await getPayload({ config: configPromise });

  const [themeSettings, uiDictionary] = await Promise.all([
    getThemeSettings(payload),
    getResolvedUiDictionary(locale),
  ]);

  const currentPalette =
    themePalettes[
      themeSettings.colorPalette as keyof typeof themePalettes
    ] || themePalettes["dark-luxury"];
  const currentRadius =
    radiusConfig[themeSettings.borderRadius as keyof typeof radiusConfig] ||
    radiusConfig["modern"];
  const themeVariables = { ...currentPalette, ...currentRadius };
  const themeStyleString = `
    :root {
      ${Object.entries(themeVariables)
        .map(([key, value]) => `${key}: ${value};`)
        .join("\n      ")}
    }
  `;

  return (
    <html lang={localeInfo[locale].tag} suppressHydrationWarning>
      <body
        className={`${inter.className} min-h-screen bg-background text-foreground antialiased flex flex-col`}
      >
        <style dangerouslySetInnerHTML={{ __html: themeStyleString }} />

        <SiteLocaleProvider locale={locale} dictionary={uiDictionary}>
          <CartProvider>
            <Header />
            <main className="flex-1 flex flex-col">{children}</main>
            <FloatingActionButton />
            <Footer />
            {(await headers()).get("host")?.split(":")[0] === "ertip.progesor.net" && <PreviewVitals />}
          </CartProvider>
        </SiteLocaleProvider>

        {serverEnv.cloudflareWebAnalyticsToken && (
          <Script
            id="cloudflare-web-analytics"
            type="module"
            src="https://static.cloudflareinsights.com/beacon.min.js"
            strategy="afterInteractive"
            data-cf-beacon={JSON.stringify({
              token: serverEnv.cloudflareWebAnalyticsToken,
            })}
          />
        )}
      </body>
    </html>
  );
}
