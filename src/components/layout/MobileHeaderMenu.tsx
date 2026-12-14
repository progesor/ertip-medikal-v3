"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ProductGroups, type MenuGroup } from "./ProductMenu";
import { QuickSearch } from "./QuickSearch";
import { ArrowRight, Menu, Search, ShoppingCart, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUiDictionary } from "@/providers/SiteLocaleProvider";
import { useCart } from "@/providers/CartProvider";
import type { SiteLocale } from "@/lib/i18n/config";
import {
  getProductsPath,
  getQuoteCartPath,
} from "@/lib/i18n/routing";

export type MobileHeaderNavItem = {
  label: string;
  href: string;
};

type MobileHeaderMenuProps = {
  locale: SiteLocale;
  navItems: MobileHeaderNavItem[];
  groups: MenuGroup[];
  ctaLabel?: string;
  ctaHref?: string;
};

export function MobileHeaderMenu({ locale, navItems, groups, ctaLabel, ctaHref }: MobileHeaderMenuProps) {
  const [isOpen, setOpen] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const { cartItems } = useCart();
  const cart = useUiDictionary().quote.title;
  const catalog = getProductsPath(locale);
  const hasGroups = groups.length > 0 && navItems.some(item => item.href === catalog);
  const close = () => dialog.current?.close();
  function open(search: boolean) {
    const panel = dialog.current;
    if (!panel) return;
    panel.showModal();
    panel.scrollTop = 0;
    setOpen(true);
    if (search) panel.querySelector("input")?.focus({ preventScroll: true });
  }
  useEffect(() => {
    if (!isOpen) return;
    const row = dialog.current?.closest("[data-fit]");
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    row?.addEventListener("desktopmenu", close);
    return () => {
      row?.removeEventListener("desktopmenu", close);
      document.body.style.overflow = overflow;
    };
  }, [isOpen]);

  return (
    <div data-header-drawer className="flex items-center gap-0.5">
      <button type="button" aria-label={storefrontText(locale, "Ürün ara", "Search products")} aria-haspopup="dialog"
        aria-controls={id} onClick={() => open(true)} className="grid size-10 place-items-center rounded-xl hover:bg-surface-muted">
        <Search aria-hidden className="size-5" />
      </button>
      <button type="button" onClick={() => open(false)} aria-expanded={isOpen} aria-controls={id}
        aria-haspopup="dialog" aria-label={storefrontText(locale, "Mobil menüyü aç", "Open mobile menu")}
        className="grid size-10 place-items-center rounded-xl border border-border hover:bg-surface-muted">
        <Menu aria-hidden className="size-5" />
      </button>
      <dialog ref={dialog} id={id} aria-label={storefrontText(locale, "Mobil navigasyon", "Mobile navigation")}
        onClose={() => setOpen(false)} onClick={e => { if (e.target === e.currentTarget) close(); }}
        className="fixed inset-x-0 top-0 bottom-auto mx-auto max-h-[95dvh] w-full max-w-2xl overflow-y-auto overscroll-contain rounded-b-2xl bg-background text-text-main shadow-2xl backdrop:bg-surface-inverse/55">
        <div className="px-4 pb-5">
          <div className="mb-2 flex h-14 items-center justify-between">
            <span className="text-lg font-bold">{storefrontText(locale, "Menü", "Menu")}</span>
            <button type="button" aria-label={storefrontText(locale, "Mobil menüyü kapat", "Close mobile menu")} onClick={close}
              className="-mr-2 grid size-11 place-items-center rounded-xl hover:bg-surface-muted">
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <QuickSearch locale={locale} onNavigate={close} />
          <nav aria-label={storefrontText(locale, "Mobil ana menü", "Mobile main menu")} className="mt-2">
            {hasGroups && (
              <>
                <Link href={catalog} onClick={close} className="flex min-h-12 items-center justify-between text-sm font-bold text-primary">
                  {storefrontText(locale, "Tüm ürünler", "All products")} <ArrowRight className="size-4" aria-hidden />
                </Link>
                <ProductGroups groups={groups} close={close} />
              </>
            )}
            <div className="mt-3 divide-y divide-border">
              {navItems.filter(item => !hasGroups || item.href !== catalog).map(item => (
                <Link key={item.href + item.label} href={item.href} onClick={close}
                  className="flex min-h-11 items-center py-2 text-sm font-semibold hover:text-primary">{item.label}</Link>
              ))}
            </div>
          </nav>
          <Link href={getQuoteCartPath(locale)} onClick={close}
            className="mt-3 flex min-h-12 items-center gap-3 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground">
            <ShoppingCart aria-hidden className="size-5" /> {cart}
            <span className="ml-auto">{cartItems.length}</span>
          </Link>
          {ctaLabel && ctaHref && (
            <Button asChild size="lg" className="mt-2 w-full rounded-xl">
              <Link href={ctaHref} onClick={close}>{ctaLabel}</Link>
            </Button>
          )}
        </div>
      </dialog>
    </div>
  );
}
