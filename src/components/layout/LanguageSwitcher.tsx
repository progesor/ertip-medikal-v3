"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { localizedCatalogHref } from "@/lib/catalog/selection";
import { usePathname, useSearchParams } from "next/navigation";
import { Check, ChevronDown, Globe2 } from "lucide-react";
import { localeInfo, siteLocales, type SiteLocale } from "@/lib/i18n/config";
import type { AlternatePaths } from "@/lib/i18n/alternateLocale";

const subscribe = () => () => {};
const client = () => true;
const server = () => false;

export function LanguageSwitcher({ currentLocale, sourcePathname, alternates }: {
  currentLocale: SiteLocale;
  sourcePathname: string;
  alternates: AlternatePaths;
}) {
  const search = useSearchParams();
  const clientPathname = usePathname();
  const hydrated = useSyncExternalStore(subscribe, client, server);
  const pathname = (hydrated && clientPathname) || sourcePathname;
  const [resolved, setResolved] = useState<{ path: string; links: AlternatePaths }>();
  const root = useRef<HTMLDetailsElement>(null);
  const current = localeInfo[currentLocale];

  useEffect(() => {
    const menu = root.current;
    if (!menu) return;
    menu.open = false;
    const outside = (event: Event) => {
      if (!menu.contains(event.target as Node)) menu.open = false;
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [pathname]);

  const links = pathname === sourcePathname ? alternates : resolved?.path === pathname ? resolved.links : null;
  const pending = useRef<AbortController | null>(null);
  useEffect(() => () => pending.current?.abort(), [pathname]);
  // Shared layouts survive client navigation. Resolve new slugs only when the menu opens.
  async function resolve() {
    if (!root.current?.open || links) return;
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    try {
      const response = await fetch("/api/public/alternate-locale?pathname=" + encodeURIComponent(pathname), { signal: controller.signal });
      if (!response.ok) return;
      const data: AlternatePaths = await response.json();
      if (!controller.signal.aborted) setResolved({ path: pathname, links: data });
    } catch {
      // Keep unavailable links disabled. Reopening retries the request.
    }
  }
  return (
    <details ref={root} onToggle={resolve} className="group/lang relative shrink-0"
      onKeyDown={event => {
        if (event.key === "Escape") {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}
    >
      <summary aria-label={current.change + " · " + current.label}
        className="flex h-10 cursor-pointer list-none items-center gap-1 rounded-[var(--radius)] border border-border bg-surface px-2 text-xs font-bold text-text-main transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-2 focus-visible:outline-ring sm:gap-1.5 sm:px-2.5 [&::-webkit-details-marker]:hidden">
        <Globe2 className="h-4 w-4" aria-hidden />
        {current.code}
        <ChevronDown className="hidden h-3 w-3 transition-transform group-open/lang:rotate-180 sm:block" aria-hidden />
      </summary>
      <div aria-busy={!links} className="absolute left-1/2 z-50 mt-2 w-52 -translate-x-1/2 min-[480px]:right-0 min-[480px]:left-auto min-[480px]:translate-x-0 rounded-[var(--radius)] border border-border bg-surface p-1.5 text-sm shadow-xl">
        {siteLocales.map(lang => {
          const { label, tag } = localeInfo[lang];
          const selected = lang === currentLocale;
          const path = links?.[lang];
          const href = !selected && path && /^\/(?!\/)/.test(path)
            ? localizedCatalogHref(path, new URLSearchParams(search.toString())) : undefined;
          // A full navigation refreshes the language-specific shared layout.
          return (
            <a key={lang} href={href} hrefLang={tag} lang={tag}
              aria-current={selected ? "page" : undefined} aria-disabled={!selected && !href || undefined}
              className={"flex min-h-11 items-center justify-between rounded-[var(--radius)] px-3 " +
                (selected ? "bg-primary/10 font-semibold text-primary" : href ? "text-text-main hover:bg-surface-muted focus-visible:bg-surface-muted" : "text-text-muted opacity-60")}>
              {label}
              {selected && <Check className="h-4 w-4" aria-hidden />}
            </a>
          );
        })}
      </div>
    </details>
  );
}
