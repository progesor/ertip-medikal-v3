"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Play, ScanSearch, X } from "lucide-react";
import { useSiteLocale } from "@/providers/SiteLocaleProvider";
import { catalogLabel } from "@/lib/i18n/catalogLabels";
import { filmPlaybackUrl } from "@/lib/catalog/film-playback";
import type { CatalogVariant, CloseUpPhoto, ProductFilm } from "@/types/product-presentation";

type Detail = CatalogVariant & { detailPhoto: NonNullable<CatalogVariant["detailPhoto"]> };

export function ProductMedia({ film, general, rows, selected, select, title }: {
  film?: ProductFilm;
  general?: CloseUpPhoto;
  rows: CatalogVariant[];
  selected?: CatalogVariant;
  select: (row: CatalogVariant) => void;
  title: string;
}) {
  const locale = useSiteLocale();
  const en = locale === "en";
  const dialog = useRef<HTMLDialogElement>(null);
  const label = useId();
  const [view, setView] = useState<"film" | "general" | Detail | null>(null);
  const details = rows.filter((row): row is Detail => Boolean(row.detailPhoto) && row.isActive !== false);
  const matching = details.find(row => row === selected);
  const first = matching ?? (general ? "general" : details[0]);
  const active = typeof view === "object" ? view : null;
  const visiblePhoto = view === "general" ? general : active?.detailPhoto;
  const thumbnail = first === "general" ? general : first?.detailPhoto;
  const overview = storefrontText(locale, "Ürün detayı", "Product detail");
  const open = view !== null;

  useEffect(() => {
    const element = dialog.current;
    if (!open || !element) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    element.showModal();
    return () => {
      document.body.style.overflow = overflow;
      element.close();
    };
  }, [open]);

  if (!film && !first) return null;
  const filmLabel = storefrontText(locale, "Ürün filmini izle", "Watch product film");
  const detailLabel = storefrontText(locale, "Yakın çekimleri incele", "View close-ups");
  const names = (row: Detail) => catalogLabel(row.title ?? "", locale);
  const button = "flex min-h-16 w-full items-center gap-3 rounded-xl border border-border bg-surface p-2 text-left text-sm font-semibold text-text-main transition-colors hover:border-primary/60 hover:bg-surface-muted";
  const seconds = film?.durationSeconds;
  const duration = seconds && [Math.floor(seconds / 60), String(seconds % 60).padStart(2, "0")].join(":");

  return (
    <div className="mt-3 grid gap-2">
      {film && (
        <button type="button" className={button} aria-haspopup="dialog" onClick={() => setView("film")}>
          <span className="relative grid h-14 w-24 shrink-0 place-items-center overflow-hidden rounded-lg bg-primary">
            {film.poster && <Image src={film.poster} fill alt="" sizes="96px" className="object-cover" />}
            <span className="relative grid size-8 place-items-center rounded-full bg-white/95 text-primary shadow-sm">
              <Play aria-hidden className="ml-0.5 size-4 fill-current" />
            </span>
          </span>
          <span className="grow">
            {filmLabel}
            {film.animation && <span className="mt-0.5 block text-xs font-normal text-text-muted">
              {storefrontText(locale, "3B animasyon", "3D animation")}
            </span>}
          </span>
          {duration && <span className="pr-2 text-xs tabular-nums text-text-muted">{duration}</span>}
        </button>
      )}
      {first && thumbnail && (
        <button type="button" className={button} aria-haspopup="dialog" onClick={() => setView(first)}>
          <span className="relative h-14 w-24 shrink-0 overflow-hidden rounded-lg bg-white">
            <Image src={thumbnail.src} fill alt="" sizes="96px"
              className="object-contain" />
          </span>
          <span className="grow">{detailLabel}
            <span className="mt-0.5 block text-xs font-normal text-text-muted">
              {matching ? matching.sku || names(matching) : general ? overview :
                locale === "pt-br" ? `Modelos disponíveis (${details.length})` : locale === "es" ? `Modelos disponibles (${details.length})` : en ? `${details.length} available` : `${details.length} model`}
            </span>
          </span>
          <ScanSearch aria-hidden className="mr-2 size-5 shrink-0 text-primary" />
        </button>
      )}
      <dialog ref={dialog} aria-labelledby={label}
        className="fixed inset-0 m-auto max-h-[94dvh] w-[94vw] max-w-4xl overflow-y-auto overscroll-contain rounded-2xl bg-surface p-0 text-text-main shadow-xl backdrop:bg-black/75"
        onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
        onClose={() => setView(null)}>
        {open && <div>
          <div className="flex items-center justify-between gap-3 border-b border-border py-2 pl-4 pr-2 sm:pl-6">
            <h3 id={label} className="text-sm font-semibold sm:text-base">{title}</h3>
            <button type="button" aria-label={storefrontText(locale, "Kapat", "Close")} onClick={() => dialog.current?.close()}
              className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-surface-muted">
              <X className="size-5" />
            </button>
          </div>
          {view === "film" && film && <>
            <video playsInline controls muted autoPlay preload="none" aria-label={filmLabel}
              className="max-h-[70dvh] w-full bg-black object-contain">
              {film.portrait && <source src={filmPlaybackUrl(film.portrait)} media="(max-width: 767px) and (orientation: portrait)" />}
              <source src={filmPlaybackUrl(film.landscape)} />
              <a href={film.landscape}>{filmLabel}</a>
            </video>
            {film.caption && <p className="px-4 py-3 text-xs leading-relaxed text-text-muted sm:px-6 sm:text-sm">
              {film.caption}
            </p>}
          </>}
          {visiblePhoto && (
            <div className="space-y-3 p-4 sm:p-6">
              <div className="relative h-[min(46dvh,80vw)] overflow-hidden rounded-xl border border-border bg-white">
                <Image key={visiblePhoto.src} src={visiblePhoto.src} fill sizes="(max-width: 960px) 94vw, 850px"
                  className="object-contain"
                  alt={visiblePhoto.alt || (active ? [title, active.sku, names(active)].filter(Boolean).join(" · ") : title)} />
              </div>
              {details.length > 0 && <div role="group" aria-label={storefrontText(locale, "Yakın çekimi bulunan modeller", "Available close-ups")}
                className="flex flex-wrap gap-2">
                {general && (
                  <button type="button" aria-pressed={view === "general"} onClick={() => setView("general")}
                    className="min-h-11 rounded-lg border border-border px-3 text-sm font-semibold hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary">
                    {overview}
                  </button>
                )}
                {details.map(row => (
                  <button key={row.id || row.combinationKey || row.sku} type="button" aria-pressed={row === active} onClick={() => setView(row)}
                    className="min-h-11 rounded-lg border border-border px-3 text-sm font-semibold hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary">
                    {row.sku || names(row)}
                  </button>
                ))}
              </div>}
              {active && <div className="flex flex-col gap-3 border-t border-border pt-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                <div aria-live="polite">
                  <strong className="block">{active.sku}</strong>
                  {names(active)}
                </div>
                {selected === active
                  ? <span className="flex items-center gap-2 font-semibold text-success">
                      <Check className="size-4" />{storefrontText(locale, "Seçili model", "Selected model")}
                    </span>
                  : <button type="button" onClick={() => { dialog.current?.close(); select(active); }}
                      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 font-semibold text-white">
                      {storefrontText(locale, "Bu modeli seç", "Select this model")} <ArrowRight className="size-4" />
                    </button>}
              </div>}
            </div>
          )}
        </div>}
      </dialog>
    </div>
  );
}
