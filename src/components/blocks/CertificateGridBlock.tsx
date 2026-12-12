"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { certificateGroup, certificateGroups } from "@/lib/catalog/inquiry";
import { certificateInfo, certificateMatches } from "@/lib/catalog/certificates";
import { ArrowUpRight, FileText, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type { Certificate } from "@/types";
import { getCertificateDictionary } from "@/lib/i18n/certificateDictionary";
import { useSiteLocale } from "@/providers/SiteLocaleProvider";

export function CertificateGridBlock({ title, certificates, first }: { title?: string; certificates: Certificate[]; first?: boolean }) {
  const Heading = first ? "h1" : "h2";
  const locale = useSiteLocale();
  const en = locale === "en";
  const dictionary = getCertificateDictionary(locale);
  const requestedGroup = certificateGroup(useSearchParams().get("group"));
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("");
  const [index, setIndex] = useState(0);
  const [viewing, setViewing] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!viewing) return;
    dialog.current?.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previous; };
  }, [viewing]);
  const labels = en ? ["All", "Product documents", "Quality systems", "Company and brand", "Distribution"] :
    ["Tümü", "Ürün belgeleri", "Kalite sistemleri", "Şirket ve marka", "Distribütörlük"];
  const docs = (certificates ?? []).filter(c => c.image?.url || c.document?.url).map(c => certificateInfo(c, en));
  const group = docs.some(doc => doc.group === requestedGroup) ? requestedGroup : 0;
  const list = docs.filter(d => (!group || d.group === group) && certificateMatches(d, query, language));
  const filters = Boolean(query || language || group);
  function changeGroup(next: number) {
    const url = new URL(window.location.href);
    if (next) url.searchParams.set("group", certificateGroups[next]);
    else url.searchParams.delete("group");
    setIndex(0);
    window.history.replaceState(null, "", url.pathname + url.search);
  }
  function clearFilters() {
    setQuery("");
    setLanguage("");
    changeGroup(0);
  }
  const current = list[index] ?? list[0];
  if (!docs.length) return null;
  const move = (by: number) => setIndex(i => (i + by + list.length) % list.length);

  const languageChoices = [
    ["tr", en ? "Turkish" : "Türkçe"], ["en", en ? "English" : "İngilizce"], ["other", en ? "Other" : "Diğer"],
  ].filter(([code]) => docs.some(d => certificateMatches(d, "", code)));
  return <section className="bg-surface-muted/40 py-7 md:py-12">
    <div className="container mx-auto max-w-7xl px-4">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <Heading className="text-balance text-3xl font-bold tracking-tight text-text-main md:text-4xl">{title || dictionary.defaultTitle}</Heading>
        <div className="flex w-full flex-wrap gap-2 lg:w-auto">
          <label className="flex min-h-12 min-w-0 flex-[2_1_10rem] items-center gap-2 rounded-xl border border-border bg-surface px-3 focus-within:ring-2 focus-within:ring-ring lg:min-w-64">
            <Search className="size-4 shrink-0 text-text-muted" aria-hidden />
            <input type="search" className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
              value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}
              aria-label={en ? "Search documents" : "Belge ara"}
              placeholder={en ? "Name or standard" : "Belge veya standart"} />
          </label>
          {languageChoices.length > 1 && <select className="min-h-12 flex-1 rounded-xl border border-border bg-surface px-2 text-sm font-semibold text-text-main"
            aria-label={en ? "Document language" : "Belge dili"} value={language}
            onChange={e => { setLanguage(e.target.value); setIndex(0); }}>
            <option value="">{en ? "All languages" : "Tüm diller"}</option>
            {languageChoices.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
          </select>}
        </div>
      </div>
      <div role="group" aria-label={en ? "Document categories" : "Belge grupları"}>
        <select aria-label={en ? "Document category" : "Belge grubu"} value={group} onChange={e=>changeGroup(Number(e.target.value))}
          className="min-h-12 w-full rounded-xl border border-border bg-surface px-3 text-sm font-semibold text-text-main md:hidden">
          {labels.map((label,i) => {
            const count = i ? docs.filter(d=>d.group === i).length : docs.length;
            return count ? <option key={label} value={i}>{i ? label : en ? "All documents" : "Tüm belgeler"} ({count})</option> : null;
          })}
        </select>
        <div className="hidden flex-wrap gap-2 md:flex">
          {labels.map((label,i) => {
            const count = i ? docs.filter(d => d.group === i).length : docs.length;
            return count ? <button type="button" key={label} aria-pressed={i === group} onClick={() => changeGroup(i)}
              className="min-h-11 rounded-xl border border-border bg-surface px-3 text-sm font-semibold hover:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground">{label} ({count})</button> : null;
          })}
        </div>
      </div>
      <div className="my-3 flex min-h-10 items-center justify-between gap-3 text-sm text-text-muted">
        <p role="status">{!list.length ? (en ? "No matching documents" : "Belge bulunamadı")
          : en ? `${list.length} document${list.length === 1 ? "" : "s"}` : `${list.length} belge`}</p>
        {filters && <button type="button" onClick={clearFilters}
          className="min-h-11 font-semibold text-primary underline underline-offset-4">
          {en ? "Clear filters" : "Filtreleri temizle"}
        </button>}
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 lg:grid-cols-4 xl:grid-cols-5">
        {list.map((doc,i) => <button key={doc.id || i} type="button" aria-label={doc.label} aria-haspopup="dialog"
          onClick={() => { setIndex(i); setViewing(true); }}
          className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface text-left transition hover:border-primary hover:shadow-md">
          <span className="relative aspect-[1/1.32] w-full bg-surface-muted">
            {doc.image?.url ? <Image src={doc.image.url} alt="" fill sizes="(max-width:768px) 46vw, 240px" className="object-contain p-3" /> : <FileText className="absolute inset-0 m-auto size-12 text-primary" aria-hidden />}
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
    <dialog ref={dialog} onClose={() => setViewing(false)} aria-label={current?.label} onKeyDown={event => {
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    }} className="fixed m-auto max-h-[94dvh] w-[94vw] max-w-5xl overflow-auto rounded-2xl bg-surface text-text-main backdrop:bg-black/70">
      {viewing && current && <>
        <div className="sticky top-0 z-10 flex items-center justify-between gap-1 border-b border-border bg-surface p-2">
          <span aria-live="polite" className="pl-2 font-mono text-sm">{index+1} / {list.length}</span>
          <div className="flex">
            {list.length > 1 && <><button type="button" className="rounded-lg p-3 hover:bg-surface-muted" onClick={()=>move(-1)} aria-label={dictionary.previous}><ChevronLeft /></button>
            <button type="button" className="rounded-lg p-3 hover:bg-surface-muted" onClick={()=>move(1)} aria-label={dictionary.next}><ChevronRight /></button></>}
            <button type="button" className="rounded-lg p-3 hover:bg-surface-muted" onClick={()=>dialog.current?.close()} aria-label={dictionary.close}><X /></button>
          </div>
        </div>
        <div className="grid items-center md:grid-cols-[3fr_2fr]">
          <div className="relative h-[52dvh] bg-surface-muted md:h-[76dvh]">
            {current.document?.url ? <iframe title={current.label} className="size-full" src={current.document.url} /> :
              <Image src={current.image.url} alt={current.label} fill sizes="(max-width:768px) 180vw, 1200px" className="object-contain p-3" />}
          </div>
          <div className="space-y-3 p-4 sm:p-7">
            <h2 className="text-xl font-bold md:text-2xl">{current.label}</h2>
            {current.issuer && <p className="font-semibold text-primary">{current.issuer}</p>}
            <p className="text-sm leading-relaxed text-text-muted">{current.description || (en ? "See the document for its scope and dates." : "Kapsam ve tarih bilgilerini belge üzerinde inceleyebilirsiniz.")}</p>
            <a href={current.document?.url || current.image.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground hover:underline">
              {en ? "Open original" : "Belgeyi tam boy aç"}<ArrowUpRight className="size-4" />
            </a>
          </div>
        </div>
      </>}
    </dialog>
  </section>;
}
