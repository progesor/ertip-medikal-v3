"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart, Search } from "lucide-react";
import { useCart } from "@/providers/CartProvider";
import { Button } from "@/components/ui/button";
import type { SiteLocale } from "@/lib/i18n/config";
import {
  getProductsPath,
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
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const labels =
    locale === "en"
      ? {
          searchPlaceholder: "Name or SKU",
          searchAria: "Search products",
          cart: "Quote cart",
          product: "product",
          products: "products",
        }
      : {
          searchPlaceholder: "Ürün / SKU",
          searchAria: "Ürün ara",
          cart: "Teklif sepeti",
          product: "ürün",
          products: "ürün",
        };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(
        `${getProductsPath(locale)}?q=${encodeURIComponent(searchQuery)}`,
      );
    }
  };

  return (
    <div className="flex items-center gap-1.5 xl:gap-3">
      <form
        onSubmit={handleSearch}
        data-header-search
        className="relative"
      >
        <input
          type="text"
          aria-label={labels.searchAria}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={labels.searchPlaceholder}
          className="w-full bg-surface-muted border border-border text-sm rounded-[var(--radius-2xl)] pl-4 pr-10 py-2 text-text-main placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring outline-none transition-all"
        />
        <button
          type="submit"
          aria-label={labels.searchAria}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-primary"
        >
          <Search className="w-4 h-4" />
        </button>
      </form>

      <Link
        href={getQuoteCartPath(locale)}
        aria-label={
          cartItems.length > 0
            ? `${labels.cart} (${cartItems.length} ${
                cartItems.length === 1 ? labels.product : labels.products
              })`
            : labels.cart
        }
        className="relative inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-primary px-2.5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90 sm:px-4"
      >
        <ShoppingCart className="size-5" />
        <span className="hidden sm:inline">{locale === "en" ? "My quote list" : "Teklif listem"}</span>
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
