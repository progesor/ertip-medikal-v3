"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import type { SiteLocale } from "@/lib/i18n/config";

export type MenuGroup = { label: string; href: string; image: string };

export function ProductGroups({ groups, close }: { groups: MenuGroup[]; close: () => void }) {
  return (
    <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:gap-3">
      {groups.map(({ href, label, image }) =>
        <li key={href} className="min-w-0">
          <Link href={href} prefetch={false} onClick={close}
            className="group flex h-full items-center gap-2 rounded-xl bg-surface-muted p-1.5 text-xs font-semibold leading-snug text-text-main hover:bg-primary/10 hover:text-primary sm:gap-3 sm:p-2 sm:text-sm lg:text-base">
            <Image src={image} alt="" width={84} height={60} sizes="(max-width: 640px) 44px, 84px"
              className="h-11 w-[32%] max-w-20 rounded-lg object-contain motion-safe:transition-transform group-hover:scale-105 sm:h-16" />
            <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span>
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
  const en = locale === "en";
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
    <div data-products-menu className="flex items-center rounded-lg text-text-main hover:bg-primary/10"
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close(); }}
      onKeyDown={e => { if (e.key === "Escape" && open) { close(); toggle.current?.focus(); } }}>
      <Link href={href} onClick={close} className="hover:text-primary">{label}</Link>
      <button ref={toggle} aria-label={en ? "Product groups" : "Ürün grupları"} aria-expanded={open}
        aria-controls={open ? id : undefined} type="button" onClick={() => setOpen(!open)}
        className="grid h-10 w-8 place-items-center rounded-lg hover:text-primary">
        <ChevronDown aria-hidden className={`size-4 motion-safe:transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} className="absolute left-1/2 top-full z-10 max-h-[78dvh] w-[min(60rem,94vw)] -translate-x-1/2 overflow-y-auto rounded-b-2xl border border-border bg-background px-5 pb-5 shadow-xl">
          <div className="flex min-h-14 items-center justify-between gap-4">
            <span className="text-lg font-bold">{en ? "Product groups" : "Ürün grupları"}</span>
            <Link href={href} onClick={close} className="flex items-center gap-2 text-sm font-bold text-primary hover:underline">
              {en ? "All products" : "Tüm ürünler"} <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
          <ProductGroups groups={groups} close={close} />
        </div>
      )}
    </div>
  );
}
