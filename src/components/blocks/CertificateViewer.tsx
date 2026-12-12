"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight, Award, ChevronLeft, ChevronRight, FileText, Languages, Scan, X, ZoomIn } from "lucide-react";
import type { certificateInfo } from "@/lib/catalog/certificates";
import { getCertificateDictionary } from "@/lib/i18n/certificateDictionary";
import { useSiteLocale } from "@/providers/SiteLocaleProvider";
import styles from "./CertificateViewer.module.css";

type ViewerProps = {
  documents: ReturnType<typeof certificateInfo>[];
  groupLabel: string;
  index: number;
  onMove: (by: number) => void;
  onClose: () => void;
};

type Zoom = { width: number; height: number; x: number; y: number };
const control = "grid size-11 shrink-0 place-items-center rounded-full border border-border bg-surface text-text-main shadow-sm transition hover:border-primary/30 hover:bg-primary/10 focus-visible:ring-2 focus-visible:ring-ring";

export function CertificateViewer({ documents, groupLabel, index, onMove, onClose }: ViewerProps) {
  const doc = documents[index];
  const count = documents.length;
  const firstThumb = Math.max(0, Math.min(index - 2, count - 5));
  const dictionary = getCertificateDictionary(useSiteLocale());
  const dialog = useRef<HTMLDialogElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const drag = useRef<{ x: number; y: number; left: number; top: number; moved: boolean } | null>(null);
  const preview = doc.image?.url && !failed;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  useLayoutEffect(() => {
    const viewport = pane.current;
    if (!viewport) return;
    // Keep the point the visitor selected in view when enlarging a scan.
    viewport.scrollLeft = zoom ? zoom.x * zoom.width - viewport.clientWidth / 2 : 0;
    viewport.scrollTop = zoom ? zoom.y * zoom.height - viewport.clientHeight / 2 : 0;
  }, [zoom]);

  function toggleZoom(event?: MouseEvent<HTMLButtonElement>) {
    if (event?.detail && drag.current?.moved) return;
    if (zoom) return setZoom(null);
    const img = photo.current;
    if (!img?.naturalWidth || !img.naturalHeight) return;
    const rect = img.getBoundingClientRect();
    const fit = Math.min(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
    const width = img.naturalWidth * fit;
    const height = img.naturalHeight * fit;
    const x = event?.detail ? (event.clientX - rect.left - (rect.width - width) / 2) / width : .5;
    const y = event?.detail ? (event.clientY - rect.top - (rect.height - height) / 2) / height : .5;
    setZoom({ width: Math.round(width * 2.5), height: Math.round(height * 2.5), x, y });
  }

  function move(by: number) {
    if (count < 2 || by === 0) return;
    setZoom(null);
    setFailed(false);
    setReady(false);
    drag.current = null;
    onMove(by);
  }

  return (
    <dialog ref={dialog} aria-label={doc.label} className={styles.viewer} onClose={onClose}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const { left, top, right, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
          dialog.current?.close();
        }
      }}
      onKeyDown={event => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        }
      }}>
      <div className={`${styles.nav} flex items-center gap-2 border-b border-border`}>
        <span className="mr-auto text-sm font-semibold tabular-nums text-text-muted">
          <span className="text-text-main">{index + 1}</span> / {count}
        </span>
        {count > 1 && <>
          <button type="button" className={control} onClick={() => move(-1)} aria-label={dictionary.previous}>
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" className={control} onClick={() => move(1)} aria-label={dictionary.next}>
            <ChevronRight className="size-5" />
          </button>
        </>}
        <button type="button" className={control} onClick={() => dialog.current?.close()} aria-label={dictionary.close}>
          <X className="size-5" />
        </button>
      </div>
      <div key={index} ref={pane} className={styles.preview} data-zoomed={Boolean(zoom)}>
        {preview ? (
          <button type="button" aria-label={`${doc.label} · ${zoom ? dictionary.fit : dictionary.zoom}`}
            disabled={!ready}
            style={zoom ? { width: zoom.width, height: zoom.height } : undefined}
            className={`relative block size-full min-h-full min-w-full select-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring ${zoom ? "cursor-zoom-out active:cursor-grabbing" : "cursor-zoom-in"}`}
            onClick={toggleZoom}
            onPointerDown={event => {
              drag.current = null;
              if (!zoom || event.pointerType !== "mouse" || event.button !== 0 || !pane.current) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              drag.current = { x: event.clientX, y: event.clientY, left: pane.current.scrollLeft, top: pane.current.scrollTop, moved: false };
            }}
            onPointerMove={event => {
              const start = drag.current;
              if (!start || !event.buttons || !pane.current || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
              const dx = start.x - event.clientX;
              const dy = start.y - event.clientY;
              if (!start.moved && Math.hypot(dx, dy) < 4) return;
              start.moved = true;
              pane.current.scrollLeft = start.left + dx;
              pane.current.scrollTop = start.top + dy;
            }}>
            <Image src={doc.image.url} alt={doc.label} fill draggable={false} loading="eager"
              sizes={zoom ? "1920px" : "(max-width: 768px) 120vw, 1280px"}
              onLoad={() => setReady(true)} onError={() => { setZoom(null); setFailed(true); }}
              ref={photo} className="pointer-events-none object-contain drop-shadow-xl" />
          </button>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-sm font-semibold text-text-muted">
            <FileText className="size-12" aria-hidden />{dictionary.previewUnavailable}
          </div>
        )}
      </div>
      <div className={styles.info} key={doc.id || doc.label} aria-live="polite" aria-atomic="true">
        <span className={`${styles.kind} inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-2 text-xs font-semibold text-primary`}>
          <FileText className="size-4" aria-hidden /> {groupLabel}
        </span>
        <h2 className={`${styles.title} mt-5 text-balance text-2xl font-extrabold tracking-tight xl:text-3xl`}>{doc.name}</h2>
        {(doc.lang || doc.issuer) && <dl className={`${styles.meta} mt-7 grid gap-5`}>
          {[
            { label: dictionary.language, value: doc.lang, icon: Languages },
            { label: dictionary.issuer, value: doc.issuer?.trim(), icon: Award },
          ].map(({ label, value, icon: Icon }) => value && (
            <div key={label} className="flex items-center gap-3">
              <dt className="text-primary"><Icon aria-hidden className="size-5" /><span className="sr-only">{label}</span></dt>
              <dd className="text-sm font-semibold text-text-main">
                <span aria-hidden className="mb-0.5 hidden text-xs font-medium text-text-muted lg:block">{label}</span>
                {value}
              </dd>
            </div>
          ))}
        </dl>}
        {doc.description?.trim() && (
          <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-text-muted">{doc.description}</p>
        )}
      </div>
      <div className={`${styles.actions} border-t border-border`}>
        {count > 1 && (
          <div className={styles.thumbnails}>
            {documents.slice(firstThumb, firstThumb + 5).map((item, offset) => {
              const position = firstThumb + offset;
              return (
                <button key={item.id || position} type="button"
                  aria-label={`${position + 1} / ${count} · ${item.label}`} title={item.label}
                  aria-current={position === index ? "true" : undefined} onClick={() => move(position - index)}
                  className="relative grid aspect-[3/4] place-items-center rounded-lg border border-border bg-surface-muted transition hover:border-primary focus-visible:ring-2 focus-visible:ring-ring aria-current:border-primary aria-current:ring-1 aria-current:ring-primary">
                  {item.image?.url
                    ? <Image src={item.image.url} fill sizes="64px" alt="" className="object-contain p-1.5" />
                    : <FileText aria-hidden className="size-5" />}
                </button>
              );
            })}
          </div>
        )}
        {preview && (
          <button type="button" onClick={() => toggleZoom()} disabled={!ready}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-border px-2 text-sm font-semibold text-text-main hover:bg-surface-muted disabled:opacity-50">
            {zoom ? <Scan className="size-4" aria-hidden /> : <ZoomIn className="size-4" aria-hidden />}
            {zoom ? dictionary.fit : dictionary.zoom}
          </button>
        )}
        <a href={doc.document?.url || doc.image.url} target="_blank" rel="noopener noreferrer"
          className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-primary px-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
          {doc.document?.url ? dictionary.viewPdf : dictionary.original}<ArrowUpRight className="size-4" aria-hidden />
        </a>
      </div>
    </dialog>
  );
}
