"use client";

import { useRef } from "react";
import { useDocumentInfo, useFormFields, useLocale } from "@payloadcms/ui";
import { CheckCircle2, CircleDashed, ExternalLink, Package } from "lucide-react";
import Image from "next/image";
import { isSiteLocale, localeInfo } from "@/lib/i18n/config";
import { getProductsPath } from "@/lib/i18n/routing";
import { useMediaThumbnails } from "./useMediaThumbnails";

export function ProductEditOverview() {
  const panel = useRef<HTMLElement>(null);
  const { code } = useLocale();
  const locale = isSiteLocale(code) ? code : "tr";
  const { versionCount, hasPublishedDoc } = useDocumentInfo();
  const info = useFormFields(([fields]) => {
    const text = (name: string) => String(fields[name]?.value || "").trim();
    const count = (name: string) => {
      const field = fields[name];
      return field?.rows?.length ?? (Array.isArray(field?.value) ? field.value.length : 0);
    };
    return {
      title: text("title"),
      slug: text("slug"),
      sku: text("sku"),
      image: fields.mainImage?.value,
      categories: count("category"),
      summary: text("shortDescription"),
      description: text("description"),
      gallery: count("gallery"),
      variants: count("variants"),
      docs: count("publicDocs") + count("protectedDocs"),
      featured: fields.isFeatured?.value === true,
    };
  });
  const photo = useMediaThumbnails([info.image])(info.image);
  const checks = [
    { label: "Ürün adı", ready: !!info.title, tab: "Genel", selector: "#field-title" },
    { label: "Kategori", ready: info.categories > 0, tab: "", selector: "#field-category" },
    { label: "Ana görsel", ready: !!info.image, tab: "Görseller", selector: "#field-mainImage" },
    {
      label: "Kısa açıklama",
      ready: !!info.summary,
      tab: "Genel",
      selector: "#field-shortDescription",
    },
    {
      label: "Detaylı açıklama",
      ready: !!info.description,
      tab: "Genel",
      selector: ".ertip-description",
    },
  ];
  function jump({ tab, selector }: (typeof checks)[number]) {
    const root = panel.current?.closest("form");
    if (!root) return;
    const button = Array.from(root.querySelectorAll<HTMLButtonElement>(".tabs-field__tab-button")).find(
      (el) => el.firstChild?.textContent === tab,
    );
    if (tab && button && !button.classList.contains("tabs-field__tab-button--active")) button.click();
    requestAnimationFrame(() => {
      const field = root.querySelector<HTMLElement>(selector) || button;
      if (!field) return;
      const focus = field.matches("textarea,input,button")
        ? field
        : field.querySelector<HTMLElement>("textarea,input:not([type=hidden]),button");
      focus?.focus({ preventScroll: true });
      field.scrollIntoView({ block: "center" });
    });
  }
  return (
    <section className="ep-product" ref={panel} aria-label="Ürün özeti">
      <div className="ep-product-head">
        <span className="ep-photo">
          {photo ? (
            <Image src={photo} width={96} height={80} unoptimized alt="" />
          ) : (
            <Package size={28} />
          )}
        </span>
        <div>
          <small>
            {[
              localeInfo[locale].label,
              info.sku,
              info.featured && "Öne çıkan",
              versionCount ? versionCount + " sürüm" : "",
            ]
              .filter(Boolean)
              .join(" · ")}
          </small>
          <h2>{info.title || "Yeni ürün"}</h2>
          <small>
            {info.variants} varyant · {info.gallery} galeri görseli · {info.docs} belge
          </small>
        </div>
        {hasPublishedDoc && info.slug && (
          <a target="_blank" rel="noreferrer" href={getProductsPath(locale, info.slug)}>
            Sitede aç <ExternalLink size={14} />
          </a>
        )}
      </div>
      <div className="ep-checks">
        <strong>
          İçerik kontrolü {checks.filter((c) => c.ready).length}/{checks.length}
        </strong>
        {checks.map((item) => (
          <button key={item.label} type="button" onClick={() => jump(item)} data-ready={item.ready}>
            {item.ready ? <CheckCircle2 size={15} /> : <CircleDashed size={15} />}
            {item.label}
          </button>
        ))}
      </div>
    </section>
  );
}
