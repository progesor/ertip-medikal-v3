import type { SiteLocale } from "@/lib/i18n/config";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export type CartLocalizedIdentity = Partial<
  Record<SiteLocale, { title: string; slug: string }>
>;

export type CartItem = {
  id: string;
  title: string;
  slug: string;
  localizedIdentity?: CartLocalizedIdentity;
  variant: string;
  variantId?: string;
  sku: string;
  combinationKey?: string;
  image: string;
  quantity: number;
};

export type CartContextType = {
  cartReady: boolean;
  cartItems: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, replace?: CartItem) => void;
  updateQuantity: (index: number, newQuantity: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
};

export type ImageType = { url: string; alt?: string };

export interface Certificate {
  id: string;
  image: { url: string; alt?: string };
  document?: { url: string };
  documentGroup?: "products" | "quality" | "company" | "distribution" | null;
  documentLanguage?: "tr" | "en" | "both" | "other" | null;
  name: string;
  issuer?: string;
  description?: string;
}
