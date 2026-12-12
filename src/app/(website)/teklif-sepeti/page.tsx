"use client";

import { catalogLabel } from "@/lib/i18n/catalogLabels";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Minus,
  Plus,
  Send,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/providers/CartProvider";
import { useSiteLocale, useUiDictionary } from "@/providers/SiteLocaleProvider";
import { selectionParams, withParams } from "@/lib/catalog/selection";
import { getProductsPath } from "@/lib/i18n/routing";

type QuoteResponse = {
  success?: boolean;
  message?: string;
};

export default function QuoteCartPage() {
  const { cartReady, cartItems, removeFromCart, updateQuantity, clearCart } = useCart();
  const locale = useSiteLocale();
  const dictionary = useUiDictionary();
  const catalogPath = getProductsPath(locale);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = cartItems.reduce((sum, row) => sum + row.quantity, 0);
  const overLimit = cartItems.some(row => row.quantity > 999);
  const limitMessage = locale === "en" ? "Reduce each line to 999 units or fewer." : "Her satır için en fazla 999 adet seçebilirsiniz.";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (overLimit) return;
    setIsSubmitting(true);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const response = await fetch("/api/public/quote-request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: formData.get("customerName"),
          company: formData.get("company"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          message: formData.get("message"),
          website: formData.get("website"),
          items: cartItems.map((item) => ({
            productId: item.id,
            ...(item.combinationKey
              ? { combinationKey: item.combinationKey }
              : {}),
            sku: item.sku,
            quantity: item.quantity,
          })),
        }),
      });
      const data = (await response.json()) as QuoteResponse;

      if (response.ok && data.success) {
        setIsSuccess(true);
        clearCart();
        form.reset();
      } else {
        setError(dictionary.quote.requestError);
      }
    } catch (submissionError) {
      console.error(submissionError);
      setError(dictionary.quote.connectionError);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background py-24">
        <div className="max-w-lg rounded-[var(--radius-3xl)] border border-border/80 bg-surface p-12 text-center shadow-lg shadow-surface-inverse/5">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-success/10 text-success">
            <Send className="h-10 w-10" />
          </div>
          <h2 className="mb-4 text-3xl font-black text-text-main">
            {dictionary.quote.successTitle}
          </h2>
          <p className="mb-8 leading-relaxed text-text-muted">
            {dictionary.quote.successDescription}
          </p>
          <Button asChild size="lg" className="h-14 rounded-xl px-8 font-bold">
            <Link href={catalogPath}>{dictionary.quote.backToCatalog}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16 pt-6 md:pt-9">
      <div className="mb-4 py-2 md:mb-8" data-quote-page>
        <div className="container mx-auto max-w-7xl px-4 text-center">
          <h1 className="mb-2 text-3xl font-bold text-text-main">
            {dictionary.quote.title}
          </h1>
          <p className="text-text-muted">{dictionary.quote.description}</p>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4">
        {!cartReady ? (
          <div role="status" className="min-h-48 text-center text-text-muted">
            {locale === "en" ? "Loading your selection…" : "Seçiminiz yükleniyor…"}
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex flex-col items-center rounded-[var(--radius-3xl)] border border-border/80 bg-surface px-5 py-12 md:p-12 text-center shadow-sm shadow-surface-inverse/5">
            <ShoppingCart className="mb-6 h-20 w-20 text-text-muted/30" />
            <h3 className="mb-2 text-2xl font-bold text-text-main">
              {dictionary.quote.emptyTitle}
            </h3>
            <p className="mb-8 text-text-muted">
              {dictionary.quote.emptyDescription}
            </p>
            <Button
              asChild
              size="lg"
              className="h-14 rounded-2xl px-8 font-bold"
            >
              <Link href={catalogPath}>
                {dictionary.quote.browseProducts}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 xl:gap-12 lg:grid-cols-5">
            <div className="min-w-0 space-y-4 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-bold text-text-main sm:text-2xl">{dictionary.quote.selectedProducts}</h2>
                <p aria-live="polite" className="text-sm font-medium tabular-nums text-text-muted">
                  {locale === "en"
                    ? `${cartItems.length} line${cartItems.length === 1 ? "" : "s"} · ${total} unit${total === 1 ? "" : "s"}`
                    : `${cartItems.length} kalem · ${total} adet`}
                </p>
              </div>
              {cartItems.length > 1 && (
                <a href="#quote-contact" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary lg:hidden">
                  {locale === "en" ? "Skip to contact details" : "İletişim bilgilerine geç"}
                  <ArrowRight className="size-4 rotate-90" aria-hidden />
                </a>
              )}

              <div className="divide-y divide-border overflow-hidden rounded-[var(--radius-2xl)] border border-border/80 bg-surface shadow-sm shadow-surface-inverse/5">
                {cartItems.map((item, index) => {
                  const localizedIdentity = item.localizedIdentity?.[locale];
                  const itemTitle = localizedIdentity?.title || item.title;
                  const itemSlug = localizedIdentity?.slug || item.slug;
                  const selection = selectionParams({ sku: item.sku, id: item.variantId });
                  const productPath = getProductsPath(locale, itemSlug);
                  const productHref = withParams(productPath, selection);
                  const editId = item.variantId || item.sku;
                  selection.set("edit", editId);

                  return (
                    <div
                      key={`${item.id}-${item.variant}-${index}`}
                      className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-3 p-3 sm:grid-cols-[6rem_minmax(0,1fr)] sm:gap-x-5 sm:p-5"
                    >
                      <Link
                        href={productHref}
                        className="product-media relative aspect-square w-full overflow-hidden rounded-[var(--radius-xl)] transition-opacity hover:opacity-80"
                      >
                        <Image
                          src={item.image || "/placeholder.jpg"}
                          alt={itemTitle}
                          fill
                          className="object-contain"
                          sizes="(min-width: 640px) 96px, 72px"
                        />
                      </Link>

                      <div className="min-w-0 [overflow-wrap:anywhere]">
                        <Link href={productHref} className="group/title">
                          <h3 className="text-base sm:text-lg font-bold text-text-main transition-colors group-hover/title:text-primary">
                            {itemTitle}
                          </h3>
                        </Link>
                        <p className="mt-1 text-sm text-text-muted">{catalogLabel(item.variant, locale)}</p>
                        {item.sku && (
                          <span className="mt-2 inline-block rounded-full border border-border bg-surface-muted px-3 py-1 font-mono text-xs font-bold text-text-muted">
                            SKU: {item.sku}
                          </span>
                        )}
                      </div>

                      <div className="col-span-full flex flex-wrap items-center justify-end gap-1 min-[380px]:gap-2 border-t border-border/60 pt-2">
                        {editId && (item.variantId || item.combinationKey) && (
                          <Link href={withParams(productPath, selection)}
                            aria-label={locale === "en" ? "Edit selection" : "Seçimi düzenle"}
                            className="mr-auto inline-flex min-h-11 items-center text-xs font-semibold text-primary underline underline-offset-4 min-[380px]:text-sm">
                            <span className="min-[380px]:hidden">{locale === "en" ? "Edit" : "Düzenle"}</span>
                            <span className="hidden min-[380px]:inline">{locale === "en" ? "Edit selection" : "Seçimi düzenle"}</span>
                          </Link>
                        )}
                        <div className="flex items-center gap-1 rounded-[var(--radius)] border border-border bg-surface-muted">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(index, (item.quantity || 1) - 1)
                            }
                            className="flex size-11 items-center justify-center rounded-[var(--radius)] bg-surface text-text-main hover:text-primary disabled:opacity-35"
                            disabled={item.quantity <= 1}
                            aria-label={`${itemTitle} ${dictionary.quote.decreaseQuantitySuffix}`}
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center font-bold text-text-main">
                            {item.quantity || 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(index, (item.quantity || 1) + 1)
                            }
                            className="flex size-11 items-center justify-center rounded-[var(--radius)] bg-surface text-text-main hover:text-primary disabled:opacity-35"
                            disabled={item.quantity >= 999}
                            aria-label={`${itemTitle} ${dictionary.quote.increaseQuantitySuffix}`}
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(index)}
                          className="flex size-11 shrink-0 items-center justify-center rounded-full text-error transition-all hover:bg-error hover:text-error-foreground"
                          aria-label={`${itemTitle} ${dictionary.quote.removeProductSuffix}`}
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                      {item.quantity > 999 && <p className="col-span-full text-sm text-error">{limitMessage}</p>}
                    </div>
                  );
                })}
              </div>
              <Link className="inline-flex items-center gap-2 text-sm font-semibold text-primary underline underline-offset-4" href={catalogPath}>
                {dictionary.quote.backToCatalog}
              </Link>
            </div>

            <div id="quote-contact" className="scroll-mt-24 lg:col-span-2">
              <div className="rounded-[var(--radius-2xl)] border border-border/80 bg-surface p-4 sm:p-6 shadow-xl shadow-surface-inverse/5">
                <h2 className="mb-2 text-xl font-bold text-text-main sm:text-2xl">
                  {dictionary.quote.contactDetails}
                </h2>

                <p className="mb-6 text-sm leading-relaxed text-text-muted">
                  {locale === "en" ? "Our team will review your selection and contact you about pricing and delivery. Required fields are marked *." : "Ekibimiz seçiminizi inceleyerek fiyat ve teslimat bilgisi için size ulaşacak. * işaretli alanlar zorunludur."}
                </p>
                <form onSubmit={handleSubmit} className="relative space-y-5">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
                  >
                    <label htmlFor="quote-website">Website</label>
                    <input
                      id="quote-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                    />
                  </div>

                  {error && (
                    <div className="rounded-xl border border-error/25 bg-error/10 p-4 text-sm font-semibold text-error">
                      {error}
                    </div>
                  )}

                  <div>
                    <label htmlFor="quote-customerName" className="mb-2 block text-sm font-bold text-text-main">
                      {dictionary.quote.customerName}
                    </label>
                    <input
                      required
                      id="quote-customerName" name="customerName" autoComplete="name"
                      type="text"
                      maxLength={120}
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
                      placeholder={dictionary.quote.customerNamePlaceholder}
                    />
                  </div>
                  <div>
                    <label htmlFor="quote-company" className="mb-2 block text-sm font-bold text-text-main">
                      {dictionary.quote.company}
                    </label>
                    <input
                      id="quote-company" name="company" autoComplete="organization"
                      type="text"
                      maxLength={160}
                      className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
                      placeholder={dictionary.quote.optionalPlaceholder}
                    />
                  </div>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="quote-email" className="mb-2 block text-sm font-bold text-text-main">
                        {dictionary.quote.email}
                      </label>
                      <input
                        required
                        id="quote-email" name="email" autoComplete="email"
                        type="email"
                        maxLength={254}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
                        placeholder={dictionary.quote.emailPlaceholder}
                      />
                    </div>
                    <div>
                      <label htmlFor="quote-phone" className="mb-2 block text-sm font-bold text-text-main">
                        {dictionary.quote.phone}
                      </label>
                      <input
                        required
                        id="quote-phone" name="phone" autoComplete="tel"
                        type="tel"
                        minLength={5}
                        maxLength={50}
                        className="w-full rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
                        placeholder={dictionary.quote.phonePlaceholder}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="quote-message" className="mb-2 block text-sm font-bold text-text-main">
                      {dictionary.quote.note}
                    </label>
                    <textarea
                      id="quote-message" name="message"
                      rows={3}
                      maxLength={5_000}
                      className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-text-main outline-none transition-all placeholder:text-text-muted/50 focus:border-primary focus:ring-1 focus:ring-ring"
                      placeholder={dictionary.quote.notePlaceholder}
                    />
                  </div>

                  {overLimit && <p role="alert" className="text-sm text-error">{limitMessage}</p>}
                  <Button
                    type="submit"
                    disabled={isSubmitting || overLimit}
                    className="mt-4 h-14 w-full rounded-xl text-lg font-bold"
                  >
                    {isSubmitting
                      ? dictionary.quote.submitting
                      : dictionary.quote.submit}
                  </Button>
                  <p className="mt-4 text-center text-xs text-text-muted">
                    {dictionary.quote.privacy}{" "}
                    <Link href={`/${locale}/privacy-policy`} target="_blank" className="underline underline-offset-2">
                      {locale === "en" ? "Privacy policy" : "Gizlilik politikası"}
                    </Link>
                  </p>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
