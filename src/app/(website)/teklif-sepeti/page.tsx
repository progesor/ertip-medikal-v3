"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { catalogLabel } from "@/lib/i18n/catalogLabels";
import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  ContactRound,
  Package,
  PencilLine,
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
  const en = locale === "en";
  const catalogPath = getProductsPath(locale);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const total = cartItems.reduce((sum, row) => sum + row.quantity, 0);
  const overLimit = cartItems.some(row => row.quantity > 999);
  const limitMessage = storefrontText(locale, "Her satır için en fazla 999 adet seçebilirsiniz.", "Reduce each line to 999 units or fewer.");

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

  const summary = locale === "pt-br" ? `Itens: ${cartItems.length} · Unidades: ${total}` : locale === "es" ? `Artículos: ${cartItems.length} · Unidades: ${total}` : en
    ? `${cartItems.length} line${cartItems.length === 1 ? "" : "s"} · ${total} unit${total === 1 ? "" : "s"}`
    : `${cartItems.length} kalem · ${total} adet`;
  const card = "min-w-0 overflow-hidden rounded-3xl border border-border/80 bg-surface shadow-lg shadow-surface-inverse/5";
  const iconBox = "grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary sm:size-12";
  const stepper = "grid size-11 place-items-center rounded-xl text-text-main transition hover:bg-surface hover:text-primary disabled:opacity-30";
  const empty = cartReady && !cartItems.length;

  return (
    <div className="min-h-[72dvh] bg-surface-muted/60 pb-16 pt-8 sm:pb-24 sm:pt-12" data-quote-page>
      <div className="container mx-auto max-w-7xl px-4">
        <div className="mb-7 text-center md:mb-10">
          <h1 className="text-balance text-3xl font-black tracking-tight text-text-main sm:text-4xl">
            {isSuccess ? dictionary.quote.successTitle : dictionary.quote.title}
          </h1>
          <span aria-hidden className="mx-auto mt-4 block h-1.5 w-16 rounded-full bg-primary" />
          {!empty && !isSuccess && <p className="mx-auto mt-4 max-w-2xl text-balance text-sm leading-relaxed text-text-muted sm:text-base">
            {dictionary.quote.description}
          </p>}
        </div>

        {!cartReady ? (
          <div role="status" className="min-h-48 text-center text-text-muted">
            {storefrontText(locale, "Seçiminiz yükleniyor…", "Loading your selection…")}
          </div>
        ) : isSuccess || empty ? (
          <div className={`${card} mx-auto flex max-w-2xl flex-col items-center px-5 py-12 text-center sm:p-14`}>
            <div aria-hidden className="relative isolate mb-7 grid h-24 w-40 place-items-center">
              {isSuccess ? (
                <span className="grid size-24 place-items-center rounded-full bg-success/10 text-success">
                  <CheckCircle2 className="size-12" />
                </span>
              ) : (
                <>
                  <span className="absolute left-2 top-3 grid h-20 w-16 -rotate-[18deg] place-items-center rounded-2xl border border-primary/10 bg-primary/5 text-primary/60">
                    <Package className="mr-4 size-6" strokeWidth={1.5} />
                  </span>
                  <span className="absolute right-2 top-3 grid h-20 w-16 rotate-[18deg] place-items-center rounded-2xl border border-primary/10 bg-primary/5 text-primary/60">
                    <ClipboardList className="ml-4 size-6" strokeWidth={1.5} />
                  </span>
                  <span className="relative grid size-20 place-items-center rounded-3xl border border-border bg-surface text-primary shadow-lg shadow-primary/15">
                    <ShoppingCart className="size-9" strokeWidth={1.65} />
                  </span>
                </>
              )}
            </div>
            {!isSuccess && <h2 className="mb-3 text-balance text-2xl font-bold text-text-main">{dictionary.quote.emptyTitle}</h2>}
            <p className="mb-7 max-w-sm text-pretty leading-relaxed text-text-muted">
              {isSuccess ? dictionary.quote.successDescription : dictionary.quote.emptyDescription}
            </p>
            <Button asChild size="lg" className="min-h-12 gap-3 rounded-xl px-6 font-bold">
              <Link href={catalogPath}>
                {isSuccess ? dictionary.quote.backToCatalog : dictionary.quote.browseProducts}
                <ArrowRight aria-hidden className="size-5" />
              </Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1.52fr)_minmax(23.75rem,1fr)] xl:gap-10">
            <section aria-labelledby="quote-items" className={card}>
              <div className="flex flex-wrap items-center gap-3 border-b border-border px-4 py-5 sm:gap-4 sm:p-7">
                <span aria-hidden className={iconBox}><ShoppingCart className="size-[1.375rem]" /></span>
                <div className="min-w-0">
                  <h2 id="quote-items" className="text-xl font-extrabold tracking-tight text-text-main sm:text-2xl">{dictionary.quote.selectedProducts}</h2>
                  <p aria-live="polite" className="mt-0.5 text-sm font-medium tabular-nums text-text-muted">{summary}</p>
                </div>
                {cartItems.length > 1 && (
                  <a href="#quote-contact" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary sm:ml-auto lg:hidden">
                    {storefrontText(locale, "İletişim bilgilerine geç", "Skip to contact details")}
                    <ArrowDown className="size-4" aria-hidden />
                  </a>
                )}
              </div>
              <div className="divide-y divide-border">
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
                    <article key={`${item.id}-${item.combinationKey || item.sku}-${index}`}
                      aria-label={[itemTitle, item.sku || catalogLabel(item.variant, locale)].filter(Boolean).join(" · ")}
                      className="grid grid-cols-[5.25rem_minmax(0,1fr)] items-center gap-3 p-3 min-[380px]:grid-cols-[6rem_minmax(0,1fr)] min-[380px]:p-4 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:gap-x-5 sm:gap-y-0 sm:p-6 xl:grid-cols-[8rem_minmax(0,1fr)_auto] xl:p-7">
                      <Link href={productHref}
                        className="product-media relative aspect-square w-full overflow-hidden rounded-2xl border border-border/50 transition hover:opacity-85 sm:row-span-2">
                        {item.image ? <Image src={item.image} alt={itemTitle} fill className="object-contain"
                          sizes="(min-width: 1280px) 128px, (min-width: 640px) 112px, 96px" />
                          : <Package className="absolute inset-0 m-auto size-9 text-primary" aria-label={itemTitle} />}
                      </Link>
                      <div className="min-w-0 [overflow-wrap:anywhere] sm:self-end">
                        <h3 className="text-base font-bold leading-snug text-text-main sm:text-lg">
                          <Link href={productHref} className="transition-colors hover:text-primary">{itemTitle}</Link>
                        </h3>
                        {item.variant && <p className="mt-1.5 text-sm leading-relaxed text-text-muted">{catalogLabel(item.variant, locale)}</p>}
                        {item.sku && (
                          <span className="mt-2 inline-block max-w-full rounded-lg bg-primary/[0.075] px-2.5 py-1 font-mono text-xs font-semibold text-primary">
                            <span className="mr-1.5 font-sans text-[0.6875rem]">SKU</span>{item.sku}
                          </span>
                        )}
                      </div>
                      <div className="col-span-full flex flex-wrap items-center justify-between gap-1 border-t border-border/60 pt-2 sm:contents">
                        {editId && (item.variantId || item.combinationKey) && (
                          <Link href={withParams(productPath, selection)} aria-label={storefrontText(locale, "Seçimi düzenle", "Edit selection")}
                            className="inline-flex min-h-11 items-center gap-1.5 text-xs font-bold text-primary underline-offset-4 hover:underline min-[380px]:text-sm sm:col-start-2 sm:row-start-2 sm:w-fit sm:self-start">
                            <PencilLine className="hidden size-4 min-[360px]:block" aria-hidden />
                            <span className="min-[415px]:hidden">{storefrontText(locale, "Düzenle", "Edit")}</span>
                            <span className="hidden min-[415px]:inline">{storefrontText(locale, "Seçimi düzenle", "Edit selection")}</span>
                          </Link>
                        )}
                        <div className="ml-auto flex items-center gap-1 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:gap-2">
                          <div className="flex items-center rounded-2xl border border-border bg-surface-muted">
                            <button type="button" className={stepper} disabled={item.quantity <= 1}
                              onClick={() => updateQuantity(index, item.quantity - 1)}
                              aria-label={`${itemTitle} ${dictionary.quote.decreaseQuantitySuffix}`}>
                              <Minus className="size-4" />
                            </button>
                            <span className="min-w-8 text-center font-bold tabular-nums text-text-main">{item.quantity}</span>
                            <button type="button" className={stepper} disabled={item.quantity >= 999}
                              onClick={() => updateQuantity(index, item.quantity + 1)}
                              aria-label={`${itemTitle} ${dictionary.quote.increaseQuantitySuffix}`}>
                              <Plus className="size-4" />
                            </button>
                          </div>
                          <button type="button" onClick={() => removeFromCart(index)}
                            className="grid size-11 shrink-0 place-items-center rounded-xl text-error/80 transition hover:bg-error/10 hover:text-error"
                            aria-label={`${itemTitle} ${dictionary.quote.removeProductSuffix}`}>
                            <Trash2 className="size-[1.125rem]" />
                          </button>
                        </div>
                      </div>
                      {item.quantity > 999 && <p className="col-span-full text-sm text-error">{limitMessage}</p>}
                    </article>
                  );
                })}
              </div>
              <div className="border-t border-border bg-surface-muted/40 px-4 py-3 sm:px-7">
                <Link className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary hover:underline hover:underline-offset-4" href={catalogPath}>
                  <ArrowLeft className="size-4" aria-hidden />{storefrontText(locale, "Başka ürün ekle", "Add more products")}
                </Link>
              </div>
            </section>

            <section id="quote-contact" aria-labelledby="quote-heading" className={`${card} scroll-mt-24 [@media(min-width:1024px)_and_(min-height:850px)]:sticky lg:top-24`}>
              <div className="flex items-center gap-3 border-b border-border px-4 py-5 sm:gap-4 sm:p-7">
                <span aria-hidden className={iconBox}><ContactRound className="size-[1.375rem]" /></span>
                <div>
                  <h2 id="quote-heading" className="text-xl font-extrabold tracking-tight text-text-main sm:text-2xl">
                    {dictionary.quote.contactDetails}
                  </h2>
                  <p className="mt-0.5 text-xs text-text-muted sm:text-sm">{storefrontText(locale, "* Zorunlu alanlar", "* Required fields")}</p>
                </div>
              </div>
              <div className="p-4 sm:p-7">
                <form onSubmit={handleSubmit} className="relative grid grid-cols-1 gap-4">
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
                    <div role="alert" className="rounded-xl border border-error/25 bg-error/10 p-4 text-sm font-semibold text-error">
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
                  <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12.5rem),1fr))] gap-4">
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
                    className="min-h-[3.25rem] w-full gap-2 rounded-xl py-3.5 text-base font-bold"
                  >
                    {isSubmitting
                      ? dictionary.quote.submitting
                      : <>{dictionary.quote.submit}<Send aria-hidden className="size-[1.125rem]" /></>}
                  </Button>
                  <p className="text-center text-xs leading-relaxed text-text-muted">
                    {dictionary.quote.privacy}{" "}
                    <Link href={`/${locale}/privacy-policy`} target="_blank" className="underline underline-offset-2">
                      {storefrontText(locale, "Gizlilik politikası", "Privacy policy")}
                    </Link>
                  </p>
                </form>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
