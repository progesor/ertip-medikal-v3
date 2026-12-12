"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Play, Plus, X } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";
import styles from "./ClinicHero.module.css";

type Point = {
  title: string;
  description: string;
  feature: string;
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
  const en = locale === "en";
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
      aria-label={en ? "Explore the products in this clinic" : "Klinikteki ürünleri keşfedin"}>
      {points.map(point => (
        <button key={point.href} type="button" style={{ left: point.x + "%", top: point.y + "%" }}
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
            aria-label={en ? "View product · " + active.title : "Ürünü incele · " + active.title}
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
                <p className="mt-2 text-sm leading-5 text-text-muted">{active.description}</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                  <span className="h-px w-5 bg-primary" aria-hidden />{active.feature}
                </p>
              </div>
              <span className="mt-4 flex min-h-12 items-center justify-between gap-3 rounded-xl bg-primary px-4 text-sm font-bold text-primary-foreground group-hover:bg-primary/90">
                {en ? "View product" : "Ürünü incele"}
                <ArrowRight className="size-5 motion-safe:transition-transform group-hover:translate-x-1" aria-hidden />
              </span>
            </div>
          </Link>
          <button type="button" aria-label={en ? "Close" : "Kapat"}
            className="absolute right-2 top-2 grid size-11 place-items-center rounded-full bg-background/95 shadow-sm hover:text-primary"
            onClick={() => { close(); last.current?.focus({ preventScroll: true }); }}>
            <X className="size-5" aria-hidden />
          </button>
        </dialog>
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
