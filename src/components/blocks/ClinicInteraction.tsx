"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { useUiDictionary } from "@/providers/SiteLocaleProvider";
import { filmPlaybackUrl } from "@/lib/catalog/film-playback";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play, Plus, X } from "lucide-react";
import type { ProductFilm } from "@/types/product-presentation";
import type { SiteLocale } from "@/lib/i18n/config";
import styles from "./ClinicHero.module.css";

type Point = {
  title: string;
  id?: string | null;
  description?: string;
  feature?: string | null;
  image?: string;
  href: string;
  x: number;
  y: number;
};

const wideView = "(min-width: 72rem) and (min-height: 34rem)";

export function ClinicPoints({ points, locale }: { points: Point[]; locale: SiteLocale }) {
  const [active, setActive] = useState<Point | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDialogElement>(null);
  const last = useRef<HTMLButtonElement>(null);
  const id = useId();
  const { showcase } = useUiDictionary();
  const close = () => card.current?.close();

  useLayoutEffect(() => {
    const panel = card.current;
    const scene = root.current;
    if (!active || !panel || !scene) return;
    const wide = window.matchMedia(wideView);
    const bounds = scene.getBoundingClientRect();
    // A card beside the product should fit between the sticky header and the fold.
    const middle = bounds.top + bounds.height / 2;
    const inline = wide.matches && middle >= 292 && middle + 220 <= window.innerHeight;
    const previous = document.body.style.overflow;
    if (!panel.open) {
      if (inline) panel.show();
      else panel.showModal();
    }
    const modal = panel.matches(":modal");
    if (modal) document.body.style.overflow = "hidden";
    else panel.querySelector("a")?.focus({ preventScroll: true });
    wide.addEventListener("change", close);
    return () => {
      wide.removeEventListener("change", close);
      if (modal) document.body.style.overflow = previous;
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const outside = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !card.current?.matches(":modal")) {
        close();
        last.current?.focus({ preventScroll: true });
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [active]);

  return (
    <div ref={root} className="absolute inset-0" role="group"
      aria-label={storefrontText(locale, "Görseldeki ürünleri keşfedin", "Explore the products shown")}>
      {points.map(point => (
        <button key={point.id || [point.href, point.x, point.y].join("-")} type="button" style={{ left: `clamp(22px, ${point.x}%, 100% - 22px)`, top: `clamp(22px, ${point.y}%, 100% - 22px)` }}
          className={styles.pin} title={point.title} aria-label={point.title} aria-haspopup="dialog"
          aria-expanded={point === active} aria-controls={active === point ? id : undefined}
          onClick={e => {
            last.current = e.currentTarget;
            if (active === point) close();
            else setActive(point);
          }}>
          <span><Plus className="size-4" aria-hidden /></span>
        </button>
      ))}
      {active && (
        <dialog ref={card} id={id} aria-labelledby={id + "-title"} aria-describedby={id + "-copy"}
          className={`${styles.callout} rounded-2xl border border-border/60 bg-background text-text-main shadow-2xl backdrop:bg-surface-inverse/55`}
          data-side={active.x > 50 ? "left" : "right"}
          onClose={() => setActive(null)}
          onClick={e => { if (e.currentTarget === e.target) close(); }}>
          <Link href={active.href} key={active.href} prefetch={false}
            onNavigate={() => {
              // The new page may otherwise inherit the scroll offset of a lower marker.
              close();
              window.scrollTo({ top: 0, behavior: "instant" });
            }}
            aria-label={showcase.viewProduct + " · " + active.title}
            className="group block rounded-2xl outline-offset-[-3px] focus-visible:outline-2 focus-visible:outline-primary">
            {active.image && (
              <div className={`${styles.preview} relative overflow-hidden bg-surface-muted`}>
                <Image src={active.image} alt={active.title} fill sizes="(max-width: 480px) 100vw, 400px"
                  loading="eager" className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-[1.03]" />
              </div>
            )}
            <div className="p-5 pt-4">
              <h2 id={id + "-title"} className="text-xl font-bold leading-tight tracking-tight">{active.title}</h2>
              <div id={id + "-copy"}>
                {active.description && <p className="mt-2 text-sm leading-5 text-text-muted">{active.description}</p>}
                {active.feature && <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                  <span className="h-px w-5 bg-primary" aria-hidden />{active.feature}
                </p>}
              </div>
              <span className="mt-4 flex min-h-12 items-center justify-between gap-3 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground group-hover:bg-primary/90">
                {showcase.viewProduct}
                <ArrowRight className="size-5 motion-safe:transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </div>
          </Link>
          <button type="button" aria-label={storefrontText(locale, "Kapat", "Close")}
            className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-background/95 shadow-sm hover:text-primary"
            onClick={() => { close(); last.current?.focus({ preventScroll: true }); }}>
            <X className="size-5" aria-hidden />
          </button>
        </dialog>
      )}
    </div>
  );
}

export function FilmButton({ locale, film, title, href, label, compact = false }: {
  href: string;
  locale: SiteLocale;
  film: ProductFilm;
  title: string;
  label?: string | null;
  compact?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const { showcase } = useUiDictionary();
  const text = label?.trim() || showcase.watchFilm;
  const seconds = film.durationSeconds;
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [open]);
  return (
    <>
      <button type="button" className="group inline-flex min-h-11 items-center gap-2 text-sm font-bold hover:underline"
        aria-label={text + " · " + title} aria-haspopup="dialog"
        onClick={() => { dialog.current?.showModal(); setOpen(true); }}>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-current/40 group-hover:bg-current/10"><Play aria-hidden className="size-3 fill-current" /></span>
        {text}
        {compact && !!seconds && <span className="ml-1 font-mono text-xs font-normal tabular-nums">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>}
      </button>
      <dialog ref={dialog} aria-label={title} onClose={() => setOpen(false)}
        onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}
        className="fixed inset-0 m-auto max-h-[95dvh] w-[min(94vw,64rem)] overflow-y-auto overscroll-contain rounded-2xl bg-surface-inverse text-left text-surface-inverse-foreground shadow-2xl backdrop:bg-surface-inverse/80">
        {open && <div className="flex max-h-[95dvh] flex-col">
          <div className="flex shrink-0 items-center justify-between gap-2 py-1 pl-4 pr-1 text-sm font-semibold">
            <span className="line-clamp-2">{title}</span>
            <button className="grid size-11 shrink-0 place-items-center" type="button" aria-label={storefrontText(locale, "Videoyu kapat", "Close video")} onClick={() => dialog.current?.close()}>
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <video aria-label={title} className="min-h-0 max-h-[70dvh] w-full bg-black object-contain" autoPlay muted playsInline controls>
            {film.portrait && <source media="(max-width: 767px) and (orientation: portrait)" src={filmPlaybackUrl(film.portrait)} />}
            <source src={filmPlaybackUrl(film.landscape)} />
          </video>
          <div className="flex shrink-0 flex-col items-stretch gap-3 p-3 sm:flex-row sm:items-center sm:px-5">
            {film.caption && <p className="max-h-[16dvh] overflow-y-auto text-pretty text-xs font-normal leading-relaxed opacity-90 sm:text-sm">{film.caption}</p>}
            <Link href={href} onClick={() => dialog.current?.close()} aria-label={showcase.viewProduct + " · " + title}
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-3 rounded-lg bg-background px-5 text-sm font-semibold text-text-main hover:bg-surface-muted sm:ml-auto">
              {showcase.viewProduct} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>}
      </dialog>
    </>
  );
}
