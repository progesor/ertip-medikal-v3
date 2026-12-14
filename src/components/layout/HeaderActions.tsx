"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { QuickSearch } from "./QuickSearch";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useUiDictionary } from "@/providers/SiteLocaleProvider";
import { useCart } from "@/providers/CartProvider";
import { Button } from "@/components/ui/button";
import type { SiteLocale } from "@/lib/i18n/config";
import {
  getQuoteCartPath,
} from "@/lib/i18n/routing";

export function HeaderActions({
  locale,
  ctaLabel = "Bize Ulaşın",
  ctaHref = "/contact",
}: {
  locale: SiteLocale;
  ctaLabel?: string;
  ctaHref?: string;
}) {
  const { cartItems } = useCart();
  const cart = useUiDictionary().quote.title;
  const labels =
    {
          product: storefrontText(locale, "ürün", "product"),
          products: storefrontText(locale, "ürün", "products"),
        };

  return (
    <div className="flex items-center gap-1.5 xl:gap-3">
      <div data-header-search><QuickSearch locale={locale} /></div>

      <Link
        href={getQuoteCartPath(locale)}
        aria-label={
          cartItems.length > 0
            ? `${cart} (${cartItems.length} ${
                cartItems.length === 1 ? labels.product : labels.products
              })`
            : cart
        }
        className="relative inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-4"
      >
        <ShoppingCart className="size-5" />
        <span className="hidden sm:inline">{cart}</span>
        {cartItems.length > 0 && (
          <span className="absolute -top-1 -right-1 bg-error text-error-foreground text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-background shadow-sm">
            {cartItems.length}
          </span>
        )}
      </Link>

      {ctaLabel && ctaHref && (
        <Button asChild variant="outline" size="sm" className="hidden rounded-xl px-3 sm:flex">
        <Link href={ctaHref} title={ctaLabel}>
          <span data-header-cta>{ctaLabel}</span>
        </Link>
        </Button>
      )}
    </div>
  );
}
