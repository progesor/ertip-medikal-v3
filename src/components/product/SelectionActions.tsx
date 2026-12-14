"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Link2, MessageCircleQuestion, ShieldCheck } from "lucide-react";
import { contactHref } from "@/lib/catalog/inquiry";
import { getPagePath } from "@/lib/i18n/routing";
import type { SiteLocale } from "@/lib/i18n/config";

export function CopySelection({ href, locale }: { href: string; locale: SiteLocale }) {
  const [feedback, setFeedback] = useState<"copied" | "manual" | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useEffect(() => {
    if (feedback === "manual") field.current?.select();
  }, [feedback]);
  async function copy() {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(new URL(href, window.location.origin).href);
      setFeedback("copied");
      timer.current = window.setTimeout(() => setFeedback(null), 2500);
    } catch {
      setFeedback("manual");
      field.current?.select();
    }
  }
  return (
    <>
      <button type="button" onClick={copy}
        className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary hover:underline sm:gap-1.5">
        {feedback === "copied" ? <Check aria-hidden className="size-4" /> : <Link2 aria-hidden className="size-4" />}
        <span aria-live="polite">
          {feedback === "copied" ? (storefrontText(locale, "Kopyalandı", "Link copied")) : locale !== "tr" ? storefrontText(locale, "", "Copy link") : (
            <>
              <span className="hidden sm:inline">Bağlantıyı kopyala</span>
              <span className="sm:hidden"><span className="sr-only">Bağlantıyı </span>Kopyala</span>
            </>
          )}
        </span>
      </button>
      {feedback === "manual" && (
        <label className="basis-full text-sm">
          {storefrontText(locale, "Bu bağlantıyı seçip kopyalayın", "Select and copy this link")}
          <input readOnly ref={field} className="mt-1 block w-full rounded-lg border border-border bg-background p-2 text-base"
            onFocus={event => event.target.select()} value={new URL(href, window.location.origin).href} />
        </label>
      )}
    </>
  );
}

export function ProductSupport({ locale, sku }: { locale: SiteLocale; sku: string }) {
  return (
    <nav aria-label={storefrontText(locale, "Destek ve belgeler", "Support and documents")}
      className="flex flex-wrap items-center justify-between gap-x-3 border-t border-border/80 pt-1 text-sm font-semibold">
      <Link href={contactHref(locale, sku)} prefetch={false}
        className="inline-flex min-h-11 items-center gap-2 text-primary hover:underline">
        <MessageCircleQuestion aria-hidden className="size-4" />{storefrontText(locale, "Ürünü sor", "Ask about this product")}
      </Link>
      <Link href={getPagePath(locale, "certificates") + "?group=quality"}
        className="inline-flex min-h-11 items-center gap-2 text-text-muted hover:text-primary hover:underline">
        <ShieldCheck aria-hidden className="size-4" />{storefrontText(locale, "Kalite belgeleri", "Quality documents")}
      </Link>
    </nav>
  );
}
