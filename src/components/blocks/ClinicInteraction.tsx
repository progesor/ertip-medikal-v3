"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Play, Plus, X } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";
import styles from "./ClinicHero.module.css";

type Point = { title: string; href: string; x: number; y: number };

export function ClinicPoints({ points, locale }: { points: Point[]; locale: SiteLocale }) {
  const [active, setActive] = useState<Point | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const last = useRef<HTMLButtonElement>(null);
  const id = useId();
  const en = locale === "en";
  useEffect(() => {
    if (!active) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setActive(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setActive(null); last.current?.focus({ preventScroll: true }); }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [active]);

  return (
    <div ref={root} role="group" aria-label={en ? "Explore the products in this clinic" : "Klinikteki ürünleri keşfedin"}
      onBlur={event => { if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setActive(null); }}>
      {points.map(point => (
        <button key={point.href} type="button" style={{ left: point.x + "%", top: point.y + "%" }}
          className={styles.pin} title={point.title} aria-label={point.title}
          aria-expanded={point === active} aria-controls={active === point ? id : undefined}
          onClick={e => { last.current = e.currentTarget; setActive(active === point ? null : point); }}>
          <span><Plus className="size-4" aria-hidden /></span>
        </button>
      ))}
      {active && (
        <div id={id} aria-live="polite" className={`${styles.callout} absolute z-10 flex max-w-[92%] items-center gap-2 rounded-xl border border-border/60 bg-background/95 pl-4 pr-1 shadow-xl backdrop-blur ${active.y > 45 ? "left-3 top-3 md:left-[10%] md:top-6" : "bottom-3 right-3 md:bottom-6 md:right-6"}`}>
          <Link className="group flex items-center gap-4 py-2.5 text-sm font-bold hover:text-primary" href={active.href}>
            <span>{active.title}<span className="block text-xs font-medium text-text-muted group-hover:underline">{en ? "View product" : "Ürünü incele"}</span></span>
            <ArrowUpRight className="size-5 shrink-0" aria-hidden />
          </Link>
          <button type="button" aria-label={en ? "Close" : "Kapat"} className="grid size-11 place-items-center text-text-muted"
            onClick={() => { setActive(null); last.current?.focus({ preventScroll: true }); }}>
            <X className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </div>
  );
}

export function CrownFilm({ locale }: { locale: SiteLocale }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const title = locale === "en" ? "Crown FUE micromotor" : "Crown FUE mikromotor";
  return (
    <>
      <button type="button" className="inline-flex min-h-11 items-center gap-2 hover:text-primary" aria-haspopup="dialog"
        onClick={() => { dialog.current?.showModal(); void film.current?.play().catch(() => {}); }}>
        <span className="grid size-8 place-items-center rounded-full border border-current/40"><Play aria-hidden className="size-3 fill-current" /></span>
        {locale === "en" ? "Watch Crown" : "Crown’u izle"}
      </button>
      <dialog ref={dialog} aria-label={title} onClose={() => { film.current?.pause(); }}
        onClick={e => { if (e.target === dialog.current) dialog.current?.close(); }}
        className="fixed inset-0 m-auto w-[min(94vw,64rem)] rounded-2xl bg-surface-inverse text-surface-inverse-foreground shadow-2xl backdrop:bg-surface-inverse/80">
        <div className="flex items-center justify-between py-1 pl-5 pr-1 text-sm font-semibold">
          {title}
          <button className="grid size-11 place-items-center" type="button" aria-label={locale === "en" ? "Close video" : "Videoyu kapat"} onClick={() => dialog.current?.close()}>
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <video ref={film} aria-label={title} src="/showroom/crown-hero.mp4" className="max-h-[75dvh] w-full" preload="none" muted playsInline controls />
      </dialog>
    </>
  );
}
