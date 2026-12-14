"use client";

import { useRef, useState } from "react";
import { useDocumentInfo, useFormFields, useLocale } from "@payloadcms/ui";
import {
  Boxes,
  Eye,
  Files,
  Images,
  CheckCircle2,
  CircleDashed,
  ExternalLink,
  Package,
} from "lucide-react";
import { ProductDraft } from "./ProductDraft";
import Image from "next/image";
import { isSiteLocale, localeInfo } from "@/lib/i18n/config";
import { getProductsPath } from "@/lib/i18n/routing";
import { useMediaThumbnails } from "./useMediaThumbnails";

export function ProductEditOverview() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const { code } = useLocale();
  const locale = isSiteLocale(code) ? code : "tr";
  const { hasPublishedDoc } = useDocumentInfo();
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
  function jump({ tab, selector }: { tab: string; selector: string }) {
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
        : (field.querySelector<HTMLElement>("textarea,input:not([type=hidden])") ??
          field.querySelector<HTMLElement>("button:not(:disabled)"));
      focus?.focus({ preventScroll: true });
      field.scrollIntoView({ block: "center" });
    });
  }
  const ready = checks.filter((c) => c.ready).length;
  return (
    <section className="ep-product studio-product" ref={panel} aria-label="Ürün özeti">
      <div className="ep-product-head">
        <button
          className="ep-photo"
          type="button"
          aria-label="Ana görseli düzenle"
          onClick={() => jump(checks[2])}
        >
          {photo ? (
            <Image src={photo} width={136} height={98} unoptimized alt="" />
          ) : (
            <Package size={28} />
          )}
        </button>
        <div className="studio-product-summary">
          <small>
            {[localeInfo[locale].label, info.sku, info.featured && "Öne çıkan"]
              .filter(Boolean)
              .join(" · ")}
          </small>
          <h2>{info.title || "Yeni ürün"}</h2>
          <div className="studio-metrics">
            <button
              type="button"
              onClick={() => jump({ tab: "Görseller", selector: "#field-gallery" })}
            >
              <Images size={15} />
              {info.gallery + (info.image ? 1 : 0)} görsel
            </button>
            <button
              type="button"
              onClick={() => jump({ tab: "Seçenekler", selector: "#field-variants" })}
            >
              <Boxes size={15} />
              {info.variants} varyant
            </button>
            <button
              type="button"
              onClick={() => jump({ tab: "Belgeler ve ölçüler", selector: "#field-publicDocs" })}
            >
              <Files size={15} />
              {info.docs} belge
            </button>
          </div>
        </div>
        <div className="studio-product-actions">
          <button
            type="button"
            className="studio-action"
            onClick={() => {
              setPreview(true);
              dialog.current?.showModal();
            }}
          >
            <Eye size={16} />
            Ön izleme
          </button>
          {hasPublishedDoc && info.slug && (
            <a target="_blank" rel="noreferrer" href={getProductsPath(locale, info.slug)}>
              Sitede aç <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
      <div className="ep-checks">
        <strong>
          <svg viewBox="0 0 24 24" width="23" height="23" fill="none" aria-hidden>
            <circle cx="12" cy="12" r="9" stroke="var(--ep-line)" strokeWidth="3.2" />
            <circle
              cx="12"
              cy="12"
              r="9"
              stroke="currentColor"
              strokeWidth="3.2"
              strokeLinecap="round"
              pathLength="5"
              strokeDasharray={ready + " 5"}
              transform="rotate(-90 12 12)"
            />
          </svg>
          İçerik kontrolü {ready}/{checks.length}
        </strong>
        {checks.map((item) => (
          <button key={item.label} type="button" onClick={() => jump(item)} data-ready={item.ready}>
            {item.ready ? <CheckCircle2 size={15} /> : <CircleDashed size={15} />}
            {item.label}
          </button>
        ))}
      </div>
      <dialog
        ref={dialog}
        aria-label="Ürün ön izlemesi"
        className="ep-preview"
        onClose={() => setPreview(false)}
      >
        {preview && <ProductDraft close={() => dialog.current?.close()} />}
      </dialog>
    </section>
  );
}
