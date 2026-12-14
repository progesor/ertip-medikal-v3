"use client";

import { useFormFields } from "@payloadcms/ui";
import { useRef, useState } from "react";
import { Blocks, ChevronRight, Eye, Monitor, Pencil, Smartphone, X } from "lucide-react";
import Image from "next/image";
import { blockInfo } from "@/lib/admin/blockLibrary";
import { useMediaThumbnails } from "./useMediaThumbnails";

type Section = {
  key: string;
  type: string;
  title: string;
  text: string;
  photo: unknown;
  eyebrow: string;
  items: string[];
  name: string;
  reverse: boolean;
};

function BlockThumbnail({ type }: { type: string }) {
  return <Image alt="" width={108} height={72} unoptimized src={blockInfo(type).url} />;
}

function OutlinePreview({ sections, edit }: { sections: Section[]; edit: (i: number) => void }) {
  const photo = useMediaThumbnails(sections.map((s) => s.photo));
  return (
    <>
      {sections.map((section, i) => {
        const { type, title, text, eyebrow, items, reverse } = section;
        const image = photo(section.photo);
        const { label } = blockInfo(type);
        return (
          <article key={section.key}>
            <header>
              <span>
                {i + 1} · {label}
              </span>
              <button type="button" onClick={() => edit(i)}>
                <Pencil size={14} />
                Düzenle
              </button>
            </header>
            <div className="ep-sketch" data-type={type} data-reverse={reverse}>
              <div>
                {eyebrow && <small>{eyebrow}</small>}
                <strong>{title || section.name || label}</strong>
                {text && <p>{text}</p>}
                {items.length > 0 && (
                  <ul>
                    {items.map((item, n) => (
                      <li key={n}>{item}</li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="ep-sketch-visual">
                {image ? (
                  <Image src={image} width={380} height={250} unoptimized alt="" />
                ) : (
                  <BlockThumbnail type={type} />
                )}
              </div>
            </div>
          </article>
        );
      })}
    </>
  );
}

export function PageBuilderStudio() {
  const [open, setOpen] = useState(false);
  const [mobile, setMobile] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const panel = useRef<HTMLElement>(null);
  const sections = useFormFields(([fields]) => {
    const rows = fields.layout?.rows || [];
    return rows.map((row, i): Section => {
      const prefix = "layout." + i + ".";
      const get = (key: string) => fields[prefix + key]?.value;
      const first = (...keys: string[]) => {
        for (const key of keys) {
          const value = get(key);
          if (typeof value === "string" && value.trim()) return value.trim();
        }
        return "";
      };
      const items: string[] = [];
      for (let j = 0; j < 3; j++) {
        const item = first(
          "items." + j + ".title",
          "questions." + j + ".question",
          "members." + j + ".name",
          "steps." + j + ".title",
          "tiles." + j + ".title",
          "stats." + j + ".label",
          "features." + j + ".title",
          "buttons." + j + ".label",
        );
        if (item) items.push(item);
      }
      return {
        key: String(row.id || i),
        type: row.blockType || first("blockType") || "content",
        name: first("blockName"),
        title: first("title", "heading", "slides.0.title"),
        text: first("subtitle", "subheading", "description", "slides.0.subtitle", "content")
          .replace(/<[^>]*>/g, " ")
          .slice(0, 280),
        eyebrow: first("eyebrow"),
        items,
        reverse: first("imagePosition", "mediaPosition") === "left",
        photo:
          get("image") ||
          get("backgroundImage") ||
          get("slides.0.image") ||
          get("poster") ||
          get("images.0.image") ||
          get("items.0.image") ||
          get("tiles.0.image"),
      };
    });
  });
  function edit(index: number) {
    dialog.current?.close();
    const row = panel.current?.closest("form")?.querySelector<HTMLElement>("#layout-row-" + index);
    const button = row?.querySelector<HTMLButtonElement>(".collapsible__toggle");
    if (button && !button.classList.contains("collapsible__toggle--open")) button.click();
    requestAnimationFrame(() => {
      button?.focus({ preventScroll: true });
      row?.scrollIntoView({ block: "start" });
    });
  }
  return (
    <section className="ep-builder" ref={panel} aria-label="Sayfa düzeni">
      <header>
        <strong>
          <Blocks size={18} />
          Sayfa düzeni · {sections.length} bölüm
        </strong>
        {sections.length > 0 && (
          <button
            className="ep-primary"
            type="button"
            onClick={() => {
              setOpen(true);
              dialog.current?.showModal();
            }}
          >
            <Eye size={16} />
            Ön izleme
          </button>
        )}
      </header>
      {sections.length ? (
        <div className="ep-outline">
          {sections.map(({ key, type, name, title, items, eyebrow }, i) => {
            const { label } = blockInfo(type);
            return (
              <button key={key} type="button" onClick={() => edit(i)}>
                <BlockThumbnail type={type} />
                <span>
                  <small>
                    {i + 1} · {label}
                  </small>
                  <strong>{name || title || eyebrow || items[0] || label}</strong>
                </span>
                <ChevronRight size={15} />
              </button>
            );
          })}
        </div>
      ) : (
        <p>“Bölüm ekle” ile görsel kütüphaneden ilk bölümü seçin.</p>
      )}
      <dialog
        className="ep-preview"
        aria-label="Sayfa ön izlemesi"
        ref={dialog}
        onClose={() => setOpen(false)}
      >
        <header>
          <strong>Yerleşim ön izlemesi</strong>
          <div className="ep-segment">
            <button
              type="button"
              aria-label="Geniş ekran"
              aria-pressed={!mobile}
              onClick={() => setMobile(false)}
            >
              <Monitor size={17} />
            </button>
            <button
              type="button"
              aria-label="Telefon"
              aria-pressed={mobile}
              onClick={() => setMobile(true)}
            >
              <Smartphone size={17} />
            </button>
          </div>
          <button type="button" aria-label="Kapat" onClick={() => dialog.current?.close()}>
            <X size={19} />
          </button>
        </header>
        <p>Bu taslak, formdaki sırayı ve içeriği özetler. Dinamik bölümler şemayla gösterilir.</p>
        <div className="ep-preview-scroller">
          <div data-mobile={mobile}>{open && <OutlinePreview sections={sections} edit={edit} />}</div>
        </div>
      </dialog>
    </section>
  );
}
