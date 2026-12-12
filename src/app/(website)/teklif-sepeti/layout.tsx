import type { Metadata } from "next";
import type { ReactNode } from "react";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getResolvedUiDictionary } from "@/lib/i18n/resolvedUiDictionary";

export async function generateMetadata(): Promise<Metadata> {
  const { quote } = await getResolvedUiDictionary(await getRequestLocale());
  return {
    title: quote.title,
    description: quote.description,
    robots: { index: false, follow: true },
  };
}

export default function QuoteCartLayout({ children }: { children: ReactNode }) {
  return children;
}
