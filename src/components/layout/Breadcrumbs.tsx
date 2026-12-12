import Link from "next/link";
import { ChevronRight, Home } from "lucide-react";
import type { BreadcrumbItem } from "@/types";

import type { SiteLocale } from "@/lib/i18n/config";
import { getHomePath } from "@/lib/i18n/routing";

export function Breadcrumbs({ items, locale }: { items: BreadcrumbItem[]; locale: SiteLocale }) {
  return (
    <nav className="flex items-center space-x-2 text-sm text-text-muted mb-2 overflow-x-auto md:mb-5 whitespace-nowrap pb-2 md:pb-0">
      <Link
        href={getHomePath(locale)}
        className="hover:text-primary transition-colors flex items-center gap-1.5 font-medium"
      >
        <Home className="w-4 h-4" />
        <span>{locale === "en" ? "Home" : "Anasayfa"}</span>
      </Link>

      {items.map((item, index) => (
        <div key={index} className="flex items-center space-x-2">
          <ChevronRight className="w-4 h-4 shrink-0" />
          {item.href ? (
            <Link
              href={item.href}
              className="hover:text-primary transition-colors font-medium"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-text-main font-bold truncate max-w-[200px]">
              {item.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
