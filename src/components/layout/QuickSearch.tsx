"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { getProductsPath } from "@/lib/i18n/routing";
import type { SiteLocale } from "@/lib/i18n/config";

type Suggestion = { title: string; href: string; image: string | null; sku: string | null };

export function QuickSearch({ locale, onNavigate }: { locale: SiteLocale; onNavigate?: () => void }) {
  const en = locale === "en";
  const mobile = Boolean(onNavigate);
  const router = useRouter();
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [cursor, setCursor] = useState(-1);
  const [result, setResult] = useState<{ key: string; rows: Suggestion[] | null }>();
  const query = value.trim();
  const key = new URLSearchParams({ q: query, locale }).toString();
  const show = open && query.length >= 2;
  const rows = result?.key === key ? result.rows : undefined;
  const all = getProductsPath(locale) + "?" + new URLSearchParams({ q: query });
  function dismiss() {
    setCursor(-1);
    setOpen(false);
  }
  function follow() {
    dismiss();
    setValue("");
    onNavigate?.();
  }
  useEffect(() => {
    if (!show) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/public/product-search?" + key, { signal: controller.signal });
        const items = response.ok && await response.json();
        if (!controller.signal.aborted) setResult({ key, rows: Array.isArray(items) ? items : null });
      } catch {
        if (!controller.signal.aborted) setResult({ key, rows: null });
      }
    }, 220);
    const close = (event: PointerEvent) => {
      if (!form.current?.contains(event.target as Node)) dismiss();
    };
    document.addEventListener("pointerdown", close);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      document.removeEventListener("pointerdown", close);
    };
  }, [key, show]);
  return (
    <form role="search" action={getProductsPath(locale)} ref={form} data-quick className="relative"
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) dismiss(); }}
      onSubmit={e => {
        e.preventDefault();
        if (!query) return;
        const href = rows?.[cursor]?.href ?? all;
        follow();
        router.push(href);
      }}
      onKeyDown={e => {
        if (show && e.key === "Escape") { e.preventDefault(); dismiss(); }
      }}>
      <div className="relative">
        <input aria-label={storefrontText(locale, "Ürün ara", "Search products")} type="search" name="q" maxLength={80}
          autoComplete="off" role="combobox" aria-autocomplete="list" aria-expanded={show}
          aria-controls={show ? id : undefined} aria-activedescendant={show && rows?.[cursor] ? id + cursor : undefined}
          placeholder={storefrontText(locale, "Ürün / SKU", "Name or SKU")} value={value}
          onFocus={() => setOpen(true)} onClick={() => setOpen(true)}
          onChange={e => { setValue(e.target.value); setCursor(-1); setOpen(true); }}
          onKeyDown={e => {
            if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
            if (!rows?.length || !query) return;
            e.preventDefault();
            setOpen(true);
            const next = e.key === "ArrowDown" ? (cursor + 1) % rows.length : (cursor < 1 ? rows.length - 1 : cursor - 1);
            setCursor(next);
            document.getElementById(id + next)?.scrollIntoView({ block: "nearest" });
          }}
          className={`w-full rounded-xl border border-border bg-surface-muted pl-3 pr-10 text-text-main placeholder:text-text-muted focus:border-primary focus:ring-1 focus:ring-ring focus:outline-none ${mobile ? "h-12 text-base" : "h-10 text-sm"}`} />
        <button type="submit" aria-label={storefrontText(locale, "Ara", "Search")}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center text-text-muted hover:text-primary">
          <Search className="size-4" aria-hidden />
        </button>
      </div>
      {show && (
        <div className={`text-sm text-text-main ${mobile ? "mt-2 border-b border-border" : "absolute right-0 top-full z-20 mt-2 max-h-[min(70dvh,32rem)] w-[24rem] overflow-auto rounded-2xl border border-border bg-background p-2 shadow-xl"}`}>
          <span role="status" className={rows?.length ? "sr-only" : "block px-2 py-3 text-text-muted"}>
            {rows === undefined ? (storefrontText(locale, "Aranıyor…", "Searching…")) : rows === null
              ? (storefrontText(locale, "Katalogda arama yapabilirsiniz", "Search in the catalog"))
              : rows.length ? (locale === "pt-br" ? rows.length + " sugestões" : locale === "es" ? rows.length + " sugerencias" : en ? rows.length + " suggestions" : rows.length + " öneri")
              : (storefrontText(locale, "Sonuç yok. Başka bir ad veya kod deneyin.", "No matches. Try a different name or SKU."))}
          </span>
          <div id={id} role="listbox" aria-label={storefrontText(locale, "Ürünler", "Products")}>
            {rows?.map((item, i) => (
              <Link role="option" href={item.href} prefetch={false} id={id + i} key={item.href}
                tabIndex={-1} aria-selected={cursor === i} onClick={follow}
                className="flex min-h-14 items-center gap-3 rounded-lg p-2 hover:bg-surface-muted aria-selected:bg-primary/10">
                {item.image && <Image src={item.image} alt="" width={64} height={48} className="h-12 w-16 shrink-0 rounded-lg bg-surface-muted object-contain" />}
                <span className="min-w-0 text-sm font-semibold leading-snug [overflow-wrap:anywhere]">
                  {item.title}
                  {item.sku && <span className="mt-0.5 block text-xs font-medium text-text-muted">{item.sku}</span>}
                </span>
              </Link>
            ))}
          </div>
          <Link href={all} prefetch={false} onClick={follow} className="flex min-h-11 items-center justify-between px-2 font-bold text-primary hover:underline">
            {storefrontText(locale, "Tüm katalogda ara", "Search the full catalog")} <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      )}
    </form>
  );
}
