"use client";

import { siteLocales } from "@/lib/i18n/config";
import React, { createContext, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type {
  CartContextType,
  CartItem,
  CartLocalizedIdentity,
} from "@/types";
import { cartIdentity, upsertCart } from "@/lib/catalog/cart";
import { getQuoteCartPath } from "@/lib/i18n/routing";
import {
  useSiteLocale,
  useUiDictionary,
} from "@/providers/SiteLocaleProvider";

const CART_STORAGE_KEY = "quote_cart";
const CartContext = createContext<CartContextType | undefined>(undefined);


function readLocalizedIdentity(value: unknown): CartLocalizedIdentity | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return undefined;

  const source = value as Record<string, unknown>;
  const localizedIdentity: CartLocalizedIdentity = {};

  for (const locale of siteLocales) {
    const candidate = source[locale];
    if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
      continue;
    }

    const localized = candidate as Record<string, unknown>;
    if (typeof localized.title === "string" && typeof localized.slug === "string") {
      localizedIdentity[locale] = {
        title: localized.title,
        slug: localized.slug,
      };
    }
  }

  return Object.keys(localizedIdentity).length > 0 ? localizedIdentity : undefined;
}

function readStoredCart(): CartItem[] {
  try {
    const storedValue = localStorage.getItem(CART_STORAGE_KEY);
    if (!storedValue) return [];

    const parsedValue: unknown = JSON.parse(storedValue);
    if (!Array.isArray(parsedValue)) return [];

    return parsedValue.flatMap((value) => {
      if (!value || typeof value !== "object") return [];

      const item = value as Record<string, unknown>;
      if (
        (typeof item.id !== "string" && typeof item.id !== "number") ||
        typeof item.title !== "string" ||
        typeof item.slug !== "string" ||
        typeof item.variant !== "string" ||
        typeof item.sku !== "string" ||
        typeof item.image !== "string"
      ) {
        return [];
      }

      const quantity =
        typeof item.quantity === "number" && Number.isFinite(item.quantity)
          ? Math.max(1, Math.floor(item.quantity))
          : 1;
      const combinationKey =
        typeof item.combinationKey === "string"
          ? item.combinationKey.trim()
          : "";
      const localizedIdentity = readLocalizedIdentity(item.localizedIdentity);

      return [
        {
          id: String(item.id),
          title: item.title,
          slug: item.slug,
          ...(localizedIdentity ? { localizedIdentity } : {}),
          variant: item.variant,
          ...(typeof item.variantId === "string" ? { variantId: item.variantId } : {}),
          sku: item.sku,
          ...(combinationKey ? { combinationKey } : {}),
          image: item.image,
          quantity,
        },
      ];
    });
  } catch (error) {
    console.error("Cart read error", error);
    return [];
  }
}

function persistCart(cartItems: CartItem[]) {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const locale = useSiteLocale();
  const pathname = usePathname();
  const dictionary = useUiDictionary();
  const [cartReady, setCartReady] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [toast, setToast] = useState<{ key: string; path: string } | null>(null);
  const [paused, setPaused] = useState(false);
  const reducedMotion = useReducedMotion();
  const added = toast?.path === pathname ? cartItems.find(row => cartIdentity(row) === toast.key) : undefined;

  useEffect(() => {
    if (!toast || (paused && toast.path === pathname)) return;
    const timeout = window.setTimeout(() => setToast(null), toast.path === pathname ? 5000 : 0);
    return () => window.clearTimeout(timeout);
  }, [toast, pathname, paused]);

  useEffect(() => {
    const hydrateCart = () => {
      setCartItems(readStoredCart());
      setCartReady(true);
    };
    const timeoutId = window.setTimeout(hydrateCart, 0);

    window.addEventListener("storage", hydrateCart);

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener("storage", hydrateCart);
    };
  }, []);

  const addToCart: CartContextType["addToCart"] = (item, replace) => {
    setCartItems((previousCart) => {
      const nextCart = upsertCart(previousCart, item, replace);
      persistCart(nextCart);
      return nextCart;
    });

    if (replace) return;
    setPaused(false);
    setToast({ key: cartIdentity(item), path: pathname });
  };

  const removeFromCart = (index: number) => {
    setCartItems((previousCart) => {
      const nextCart = previousCart.filter((_, itemIndex) => itemIndex !== index);
      persistCart(nextCart);
      return nextCart;
    });
  };

  const updateQuantity = (index: number, newQuantity: number) => {
    if (newQuantity < 1) return;

    setCartItems((previousCart) => {
      const nextCart = previousCart.map((item, itemIndex) =>
        itemIndex === index ? { ...item, quantity: newQuantity } : item,
      );
      persistCart(nextCart);
      return nextCart;
    });
  };

  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem(CART_STORAGE_KEY);
  };

  const toastTitle = added?.localizedIdentity?.[locale]?.title || added?.title;

  return (
    <CartContext.Provider
      value={{
        cartReady,
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
      }}
    >
      {children}

      <AnimatePresence>
        {added && pathname !== getQuoteCartPath(locale) && (
          <motion.div
            initial={{ opacity: 0, y: reducedMotion ? 0 : -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
            transition={{ duration: 0.18 }}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={event => { if (!event.currentTarget.contains(document.activeElement)) setPaused(false); }}
            onFocus={() => setPaused(true)}
            onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
            className="fixed inset-x-3 top-20 z-50 ml-auto max-w-[24rem] overflow-hidden rounded-2xl border border-border bg-surface text-text-main shadow-2xl shadow-surface-inverse/20 sm:inset-x-6 sm:top-24"
          >
            <div className="flex items-center gap-3 p-3 pr-10 sm:p-4 sm:pr-11">
              {added.image && (
                <div className="product-media relative size-16 shrink-0 overflow-hidden rounded-xl sm:size-[4.5rem]">
                  <Image src={added.image} alt="" fill className="object-contain" sizes="72px" />
                </div>
              )}
              <div className="min-w-0" role="status" aria-atomic="true">
                <p className="flex items-center gap-1.5 text-xs font-bold text-success sm:text-sm">
                  <CheckCircle2 className="size-4 shrink-0" aria-hidden /> {dictionary.cart.added}
                </p>
                <p className="mt-1 line-clamp-2 text-sm font-bold leading-snug [overflow-wrap:anywhere]">{toastTitle}</p>
                <p className="mt-1 text-xs tabular-nums text-text-muted [overflow-wrap:anywhere]">
                  {added.sku && <span className="font-mono">{added.sku} · </span>}
                  {locale === "pt-br" ? `Na lista (${added.quantity})` : locale === "es" ? `En la lista (${added.quantity})` : locale === "en" ? `In cart (${added.quantity})` : `Sepette ${added.quantity} adet`}
                </p>
              </div>
            </div>
            <Link href={getQuoteCartPath(locale)} onClick={() => setToast(null)}
              className="flex min-h-11 items-center justify-center gap-2 border-t border-border bg-primary/5 text-sm font-bold text-primary transition hover:bg-primary/10">
              {dictionary.cart.goToCart}<ArrowRight className="size-4" aria-hidden />
            </Link>
            <button type="button" onClick={() => setToast(null)}
              className="absolute right-0 top-0 grid size-11 place-items-center text-text-muted hover:text-text-main"
              aria-label={dictionary.cart.closeNotification}>
              <X className="size-5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </CartContext.Provider>
  );
}

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};
