import { storefrontText } from "@/lib/i18n/storefrontText";
import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { BreadcrumbItem } from "@/types";

import type { SiteLocale } from "@/lib/i18n/config";
import { getHomePath } from "@/lib/i18n/routing";

export function Breadcrumbs({ items, locale }: { items: BreadcrumbItem[]; locale: SiteLocale }) {
  return (
    <nav aria-label={storefrontText(locale, "Sayfa yolu", "Breadcrumb")}
      className="mb-2 flex min-w-0 items-center gap-2 overflow-x-auto whitespace-nowrap pb-2 text-sm text-text-muted [scrollbar-width:none] md:mb-5 md:pb-0 [&::-webkit-scrollbar]:hidden">
      <Link
        href={getHomePath(locale)}
        className="flex shrink-0 items-center gap-1.5 font-medium transition-colors hover:text-primary"
      >
        <Home className="size-4" aria-hidden />
        <span className="sr-only sm:not-sr-only">{storefrontText(locale, "Anasayfa", "Home")}</span>
      </Link>

      {items.map((item, index) => (
        <div key={index} className={`flex min-w-0 items-center gap-2 ${item.href
          ? "sm:shrink-0"
          : index > 0 ? "max-sm:sr-only" : ""}`}>
          <ChevronRight className="w-4 h-4 shrink-0" />
          {item.href ? (
            <Link
              href={item.href}
              title={item.label}
              className="truncate font-medium transition-colors hover:text-primary"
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
