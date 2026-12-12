import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { BreadcrumbItem } from "@/types";

import type { SiteLocale } from "@/lib/i18n/config";
import { getHomePath } from "@/lib/i18n/routing";

export function Breadcrumbs({ items, locale }: { items: BreadcrumbItem[]; locale: SiteLocale }) {
  return (
    <nav aria-label={locale === "en" ? "Breadcrumb" : "Sayfa yolu"}
      className="mb-2 flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap pb-2 text-sm text-text-muted [scrollbar-width:none] md:mb-5 md:pb-0 [&::-webkit-scrollbar]:hidden">
      <Link
        href={getHomePath(locale)}
        className="hover:text-primary transition-colors flex items-center gap-1.5 font-medium"
      >
        <Home className="size-4" aria-hidden />
        <span className="sr-only sm:not-sr-only">{locale === "en" ? "Home" : "Anasayfa"}</span>
      </Link>

      {items.map((item, index) => (
        <div key={index} className={`flex items-center gap-2 ${item.href ? "shrink-0" : "min-w-0"}`}>
          <ChevronRight className="w-4 h-4 shrink-0" />
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-primary transition-colors font-medium"
            >
              {item.label}
            </Link>
          ) : (
            <span aria-current="page" title={item.label} className="max-w-[200px] truncate font-bold text-text-main">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
