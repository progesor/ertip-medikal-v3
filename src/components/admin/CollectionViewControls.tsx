"use client";

import { useListQuery, useLocale, useSelection, Link } from "@payloadcms/ui";
import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import {
  AlignJustify,
  ArrowUpRight,
  FileText,
  Film,
  FolderTree,
  Grid3x3,
  LayoutGrid,
  LayoutTemplate,
  Newspaper,
  Package,
  Table2,
} from "lucide-react";
import { CollectionQuickFilters } from "./CollectionQuickFilters";
import { useMediaThumbnails } from "./useMediaThumbnails";

const modes = [
  ["table", "Tablo", Table2],
  ["compact", "Sık tablo", AlignJustify],
  ["cards", "Kartlar", LayoutGrid],
  ["grid", "Izgara", Grid3x3],
] as const;
const icons = {
  products: Package,
  categories: FolderTree,
  media: FileText,
  pages: LayoutTemplate,
  news: Newspaper,
};
type Gallery = keyof typeof icons;
type Doc = {
  id: number;
  title?: string;
  alt?: string;
  filename?: string;
  _status?: string;
  updatedAt?: string;
  mainImage?: unknown;
  image?: unknown;
  sku?: string;
  layout?: unknown[];
  mimeType?: string;
  displayOrder?: number;
  isFeatured?: boolean;
  width?: number;
  height?: number;
  slug?: string;
};
const date = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Istanbul",
});

function Cards({ slug, docs, grid }: { slug: Gallery; docs: Doc[]; grid: boolean }) {
  const { code } = useLocale();
  const { selected, setSelection } = useSelection();
  const source = (item: Doc) => (slug === "media" ? item : item.mainImage || item.image);
  const photo = useMediaThumbnails(docs.map(source));
  return (
    <div className={"ep-results" + (grid ? " ep-grid" : "")}>
      {docs.map((item) => {
        const title = item.title || item.alt || item.filename || "Başlıksız kayıt";
        const Icon = item.mimeType?.startsWith("video/") ? Film : icons[slug];
        const image = photo(source(item));
        const info = [
          item.sku,
          item.isFeatured && "Öne çıkan",
          item.layout && item.layout.length + " bölüm",
          item.displayOrder !== undefined && "Sıra " + item.displayOrder,
          item.width && item.height && item.width + " × " + item.height,
          item.mimeType?.split("/")[1]?.toUpperCase(),
        ]
          .filter(Boolean)
          .join(" · ");
        return (
          <article key={item.id} className="ep-card" data-selected={!!selected.get(item.id)}>
            <Link
              prefetch={false}
              href={"/admin/collections/" + slug + "/" + item.id + "?locale=" + code}
            >
              <div className="ep-card-image">
                {image ? (
                  <Image src={image} alt="" width={400} height={260} unoptimized />
                ) : (
                  <Icon size={32} strokeWidth={1.5} />
                )}
                {item._status && (
                  <span className="ep-state" data-published={item._status === "published"}>
                    {item._status === "published" ? "Yayında" : "Taslak"}
                  </span>
                )}
              </div>
              <div className="ep-card-copy">
                <strong>{title}</strong>
                {!grid && <small>{info || item.slug || "Kayıt " + item.id}</small>}
                {!grid && item.updatedAt && (
                  <span>
                    {date.format(new Date(item.updatedAt))}
                    <ArrowUpRight size={15} />
                  </span>
                )}
              </div>
            </Link>
            <input
              type="checkbox"
              aria-label={title + " kaydını seç"}
              checked={!!selected.get(item.id)}
              onChange={() => setSelection(item.id)}
            />
          </article>
        );
      })}
    </div>
  );
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("ertip-view-mode", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("ertip-view-mode", update);
  };
}
export function CollectionViewControls() {
  const { collectionSlug: slug, data, isGroupingBy, orderableFieldName } = useListQuery();
  const route = usePathname();
  const tools = useRef<HTMLElement>(null);
  const visual = slug in icons && route === "/admin/collections/" + slug && !isGroupingBy;
  const key = "ertip-admin-view:" + slug;
  const read = useCallback(() => {
    try {
      return localStorage.getItem(key) || (slug === "media" ? "grid" : "table");
    } catch {
      return "table";
    }
  }, [key, slug]);
  const pref = useSyncExternalStore(subscribe, read, () => "table");
  const display =
    visual && (pref === "grid" || pref === "cards") ? pref : pref === "compact" ? pref : "table";
  useEffect(() => {
    const list = tools.current?.closest<HTMLElement>(".collection-list");
    if (!list) return;
    list.dataset.ertipCollectionView = display;
    return () => {
      delete list.dataset.ertipCollectionView;
    };
  }, [display, slug]);
  return (
    <>
      <section className="ertip-collection-tools" ref={tools} aria-label="Liste görünümü">
        <CollectionQuickFilters />
        <div className="ep-tools">
          {data && <small aria-live="polite">{data.totalDocs.toLocaleString("tr-TR")} kayıt</small>}
          <div className="ep-segment" role="group" aria-label="Görünüm">
            {modes.slice(0, visual ? 4 : 2).map(([mode, name, Icon]) => (
              <button
                key={mode}
                type="button"
                aria-label={name}
                title={name}
                aria-pressed={display === mode}
                onClick={() => {
                  try {
                    localStorage.setItem(key, mode);
                  } catch {
                    return;
                  }
                  window.dispatchEvent(new Event("ertip-view-mode"));
                }}
              >
                <Icon size={16} />
                <span>{name}</span>
              </button>
            ))}
          </div>
        </div>
        {orderableFieldName && (
          <small className="ep-sort-note">
            {display === "cards" || display === "grid"
              ? "Sıralamayı değiştirmek için tablo görünümüne geçin."
              : "Sırayı değiştirmek için satırın başındaki tutamağı sürükleyin."}
          </small>
        )}
      </section>
      {data && data.docs.length > 0 && (display === "cards" || display === "grid") && (
        <Cards slug={slug as Gallery} grid={display === "grid"} docs={data.docs} />
      )}
    </>
  );
}
