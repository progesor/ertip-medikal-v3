"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { certificateGroup, certificateGroups } from "@/lib/catalog/inquiry";
import { catalogText } from "@/lib/catalog/selection";
import { ArrowUpRight, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type { Certificate } from "@/types";
import { getCertificateDictionary } from "@/lib/i18n/certificateDictionary";
import { useSiteLocale } from "@/providers/SiteLocaleProvider";

function describe(cert: Certificate, en: boolean) {
  const file = cert.image?.url?.split(/[?#]/)[0].split("/").pop()?.toLowerCase() ?? "";
  const group = /incuram_distributor/.test(file) ? 4 :
    /^(iso_|tse\.)/.test(file) ? 2 :
    /trademark|tescil|tobb|sicil|satiz|faydali_model/.test(file) ? 3 : 1;
  // The original FUE Punch scans have reversed filenames. Use the language
  // printed on these two specific scans, independently of their CMS order.
  const punch = /^ce_(tr|en)\.jpg$/.test(file) && /punch/i.test(cert.name);
  const code = punch ? (file === "ce_en.jpg" ? "tr" : "en") :
    /^(iso_\d+|mikromotor_uygunluk)_(tr|en)\.jpg$/.exec(file)?.[2];
  const lang = code === "tr" ? (en ? "Turkish" : "Türkçe") : code === "en" ? (en ? "English" : "İngilizce") : "";
  const name = punch ? (en ? "ERTIP FUE Punch CE Certificate" : "ERTIP FUE Punch CE Belgesi") :
    lang ? cert.name.replace(/\s*[-–(]?\s*(Türkçe|İngilizce|English|Turkish)\)?$/iu, "") : cert.name;
  return { ...cert, group, lang, name, label: [name,lang].filter(Boolean).join(" · ") };
}

export function CertificateGridBlock({title, certificates}: { title?: string; certificates: Certificate[] }) {
  const locale = useSiteLocale();
  const en = locale === "en";
  const dictionary = getCertificateDictionary(locale);
  const requestedGroup = certificateGroup(useSearchParams().get("group"));
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const labels = en ? ["All", "Product documents", "Quality systems", "Company and brand", "Distribution"] :
    ["Tümü", "Ürün belgeleri", "Kalite sistemleri", "Şirket ve marka", "Distribütörlük"];
  const docs = (certificates ?? []).filter(c => c.image?.url || c.document?.url).map(c => describe(c, en));
  const group = docs.some(doc => doc.group === requestedGroup) ? requestedGroup : 0;
  const terms = catalogText(query).trim().split(/\s+/).filter(Boolean);
  const list = docs.filter(d => (!group || d.group === group) &&
    terms.every(term => catalogText(d.label).includes(term)));
  function changeGroup(next: number) {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("group", certificateGroups[next]);
    else url.searchParams.delete("group");
    setIndex(0);
    setQuery("");
    window.history.replaceState(null, "", url.pathname + url.search);
  }
  const current = list[index] ?? list[0];
  if (!docs.length) return null;
  const move = (by: number) => setIndex(i => (i + by + list.length) % list.length);

  return <section className="bg-surface-muted/40 py-10 md:py-14">
    <div className="container mx-auto max-w-7xl px-4">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-balance text-3xl font-bold tracking-tight text-text-main md:text-4xl">{title || dictionary.defaultTitle}</h1>
        <label className="flex h-12 w-full items-center gap-3 rounded-xl border border-border bg-surface px-4 focus-within:ring-2 focus-within:ring-ring sm:max-w-xs">
          <Search className="size-4 shrink-0 text-text-muted" aria-hidden />
          <input type="search" className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
            value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}
            aria-label={en ? "Search documents" : "Belge ara"}
            placeholder={en ? "Name or standard, e.g. ISO 13485" : "Belge adı veya standart, ör. ISO 13485"} />
        </label>
      </div>
      <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label={en ? "Document categories" : "Belge grupları"}>
        {labels.map((label,i) => {
          const count = i ? docs.filter(d => d.group === i).length : docs.length;
          return count ? <button type="button" key={label} aria-pressed={i === group} onClick={() => changeGroup(i)}
            className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm font-semibold hover:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{label} ({count})</button> : null;
        })}
      </div>
      <p role="status" className={terms.length ? "mb-4 text-sm text-text-muted" : "sr-only"}>
        {en ? `Showing ${list.length} documents` : `${list.length} belge gösteriliyor`}
      </p>
      {!list.length && <button type="button" onClick={() => changeGroup(0)}
        className="min-h-11 text-sm font-semibold text-primary underline underline-offset-4">
        {en ? "Clear filters and view all documents" : "Filtreleri temizle ve tüm belgeleri göster"}
      </button>}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((doc,i) => <button key={doc.id || i} type="button" aria-label={doc.label} aria-haspopup="dialog"
          onClick={() => { setIndex(i); dialog.current?.showModal(); }}
          className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left transition hover:border-primary hover:shadow-md">
          <span className="relative aspect-[1/1.32] w-full bg-surface-muted">
            {doc.image?.url && <Image src={doc.image.url} alt="" fill sizes="(max-width:768px) 46vw, 240px" className="object-contain p-3" />}
          </span>
          <span className="flex w-full flex-1 flex-col items-start gap-3 p-3 sm:p-4">
            <span className="text-sm font-bold leading-snug text-text-main group-hover:text-primary sm:text-base">{doc.name}</span>
            <span className="mt-auto flex w-full items-end justify-between gap-1 text-xs font-semibold text-text-muted">
              {[doc.lang,doc.issuer].filter(Boolean).join(" · ")}<ArrowUpRight className="size-4 shrink-0 text-primary" />
            </span>
          </span>
        </button>)}
      </div>
    </div>
    <dialog ref={dialog} aria-label={current?.label} onKeyDown={event => {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    }} className="fixed m-auto max-h-[94dvh] w-[94vw] max-w-5xl overflow-auto rounded-2xl bg-surface text-text-main backdrop:bg-black/70">
      {current && <>
        <div className="flex items-center justify-between gap-1 border-b border-border p-3">
          <span aria-live="polite" className="pl-2 font-mono text-sm">{index+1} / {list.length}</span>
          <div className="flex">
            <button type="button" className="rounded-lg p-3 hover:bg-surface-muted" onClick={()=>move(-1)} aria-label={dictionary.previous}><ChevronLeft /></button>
            <button type="button" className="rounded-lg p-3 hover:bg-surface-muted" onClick={()=>move(1)} aria-label={dictionary.next}><ChevronRight /></button>
            <button type="button" className="rounded-lg p-3 hover:bg-surface-muted" onClick={()=>dialog.current?.close()} aria-label={dictionary.close}><X /></button>
          </div>
        </div>
        <div className="grid items-center md:grid-cols-[3fr_2fr]">
          <div className="relative h-[52dvh] bg-surface-muted md:h-[76dvh]">
            {current.document?.url ? <iframe title={current.label} className="size-full" src={current.document.url} /> :
              <Image src={current.image.url} alt={current.label} fill sizes="(max-width:768px) 92vw, 620px" className="object-contain p-3" />}
          </div>
          <div className="space-y-4 p-5 sm:p-8">
            <h2 className="text-xl font-bold md:text-2xl">{current.label}</h2>
            {current.issuer && <p className="font-semibold text-primary">{current.issuer}</p>}
            <p className="text-sm leading-relaxed text-text-muted">{current.description || (en ? "See the document for its scope and dates." : "Kapsam ve tarih bilgilerini belge üzerinde inceleyebilirsiniz.")}</p>
            <a href={current.document?.url || current.image.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">
              {en ? "Open original" : "Belgeyi tam boy aç"}<ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </>}
    </dialog>
  </section>;
}
