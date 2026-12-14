"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronRight } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";

export type MenuGroup = { label: string; href: string; image?: string; detail: string };

export function ProductGroups({ groups, close, expanded = false }: { groups: MenuGroup[]; close: () => void; expanded?: boolean }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3">
      {groups.map(({ href, label, image, detail }) =>
        <li key={href} className="min-w-0">
          <Link href={href} prefetch={false} onNavigate={close}
            className="group flex h-full min-h-14 items-center gap-2 rounded-xl border border-border/65 bg-surface-muted/50 p-1.5 text-xs font-semibold leading-snug text-text-main transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary sm:gap-3 sm:p-2 sm:text-sm lg:pr-3 lg:text-base">
            {image && <span className="relative aspect-[3/2] w-[32%] max-w-24 shrink-0 overflow-hidden rounded-lg">
              <Image src={image} alt="" fill sizes="(max-width: 640px) 60px, 96px"
                className="object-cover motion-safe:transition-transform motion-safe:duration-300 group-hover:scale-105" />
            </span>}
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {label}
              {expanded && detail && <span aria-hidden className="mt-1 block text-pretty text-xs font-normal leading-snug text-text-muted">{detail}</span>}
            </span>
            {expanded && <ChevronRight aria-hidden className="ml-auto size-4 shrink-0 text-primary motion-safe:transition-transform group-hover:translate-x-0.5" />}
          </Link>
        </li>
      )}
    </ul>
  );
}

export function ProductMenu({ href, label, groups, locale }: {
  href: string; label: string; groups: MenuGroup[]; locale: SiteLocale;
}) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const id = useId();
  const close = () => setOpen(false);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const resize = () => { if (!root.current?.offsetWidth) close(); };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", resize);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", resize);
    };
  }, [open]);
  return (
    <div ref={root} data-products-menu className={`flex items-center rounded-lg text-text-main hover:bg-primary/10 ${open ? "bg-primary/10 text-primary" : ""}`}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }}
      onKeyDown={e => { if (e.key === "Escape" && open) { close(); toggle.current?.focus(); } }}>
      <Link href={href} onNavigate={close} className="hover:text-primary">{label}</Link>
      <button ref={toggle} aria-label={storefrontText(locale, "Ürün grupları", "Product groups")} aria-expanded={open}
        aria-controls={open ? id : undefined} type="button" onClick={() => setOpen(!open)}
        className="grid h-10 w-9 place-items-center rounded-lg hover:bg-primary/10 hover:text-primary focus-visible:outline-primary">
        <ChevronDown aria-hidden className={`size-4 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} className="absolute left-1/2 top-full z-10 max-h-[calc(100dvh-6rem)] w-[min(67rem,95vw)] -translate-x-1/2 overflow-y-auto overscroll-contain rounded-b-2xl border border-border bg-background px-6 pb-6 text-text-main shadow-xl">
          <div className="flex items-center justify-between gap-4 py-4">
            <span className="text-xl font-bold tracking-tight">{storefrontText(locale, "Ürün grupları", "Product groups")}</span>
            <Link href={href} onNavigate={close} className="inline-flex min-h-10 items-center gap-3 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              {storefrontText(locale, "Tüm ürünler", "All products")} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ProductGroups groups={groups} close={close} expanded />
        </div>
      )}
    </div>
  );
}
