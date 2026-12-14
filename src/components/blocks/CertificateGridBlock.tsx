"use client";

import { storefrontText } from "@/lib/i18n/storefrontText";
import Image from "next/image";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { certificateGroup, certificateGroups } from "@/lib/catalog/inquiry";
import { certificateInfo, certificateMatches } from "@/lib/catalog/certificates";
import { CheckCircle2, ChevronDown, FileText, Search, ZoomIn } from "lucide-react";
import { CertificateViewer } from "./CertificateViewer";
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
  const labels = [storefrontText(locale, "Tümü", "All"), storefrontText(locale, "Ürün belgeleri", "Product documents"), storefrontText(locale, "Kalite sistemleri", "Quality systems"), storefrontText(locale, "Şirket ve marka", "Company and brand"), storefrontText(locale, "Distribütörlük", "Distribution")];
  const docs = (certificates ?? []).filter(c => c.image?.url || c.document?.url).map(c => certificateInfo(c, locale));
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
  const position = index < list.length ? index : 0;
  const current = list[position];
  if (!docs.length) return null;
  const move = (by: number) => setIndex((position + by + list.length) % list.length);
  const groups = labels.map((label, id) => ({
    id, label, count: id ? docs.filter(doc => doc.group === id).length : docs.length,
  })).filter(item => item.count);

  const languageChoices = [
    ["tr", storefrontText(locale, "Türkçe", "Turkish")], ["en", storefrontText(locale, "İngilizce", "English")], ["other", storefrontText(locale, "Diğer", "Other")],
  ].filter(([code]) => docs.some(d => certificateMatches(d, "", code)));
  return (
    <section className="bg-surface-muted/50 py-9 md:py-14 lg:py-16">
      <div className="mx-auto max-w-[88rem] px-4 sm:px-6 lg:px-10">
        <div className="mb-7 text-center md:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/10 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary">
            <CheckCircle2 aria-hidden className="size-[1.125rem]" />
            {dictionary.trustBadge}
          </span>
          <Heading className="mt-4 text-balance text-3xl font-bold leading-tight tracking-tight text-text-main md:mt-5 md:text-4xl">
            {title || dictionary.defaultTitle}
          </Heading>
        </div>

        <div className="mb-6 flex flex-wrap items-center gap-2 lg:mb-8 lg:justify-between lg:gap-y-3 lg:border-b lg:border-border">
          <div role="group" aria-label={storefrontText(locale, "Belge grupları", "Document categories")} className="contents lg:block">
            <div className="relative min-w-0 flex-1 lg:hidden">
              <select aria-label={storefrontText(locale, "Belge grubu", "Document category")} value={group} onChange={e => changeGroup(Number(e.target.value))}
                className="min-h-11 w-full appearance-none truncate rounded-xl border border-border bg-surface pl-3 pr-8 text-sm font-semibold text-text-main">
                {groups.map(({id, label}) => <option key={id} value={id}>
                  {id ? label : storefrontText(locale, "Tüm belgeler", "All documents")}
                </option>)}
              </select>
              <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-3.5 size-4 text-text-muted" />
            </div>
            <div className="hidden items-center gap-4 lg:flex xl:gap-6">
              {groups.map(({id, label, count}) => (
                <button type="button" key={id} aria-pressed={id === group} onClick={() => changeGroup(id)}
                  className="-mb-px inline-flex min-h-14 items-center gap-2 border-b-2 border-transparent text-sm font-semibold text-text-muted hover:text-primary aria-pressed:border-primary aria-pressed:text-primary">
                  {label}
                  {id === 0 && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs tabular-nums">{count}</span>}
                </button>
              ))}
            </div>
          </div>
          <div className="contents lg:mb-2 lg:flex lg:items-center lg:gap-2">
            <label className="order-last flex min-h-11 w-full min-w-0 items-center gap-2 rounded-xl border border-border bg-surface px-3 focus-within:ring-2 focus-within:ring-ring sm:order-none sm:w-auto sm:flex-1 lg:w-48 xl:w-56">
              <Search className="size-4 shrink-0 text-text-muted" aria-hidden />
              <input type="search" className="min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
                value={query} onChange={event => { setQuery(event.target.value); setIndex(0); }}
                aria-label={storefrontText(locale, "Belge ara", "Search documents")}
                placeholder={storefrontText(locale, "Belge veya standart", "Name or standard")} />
            </label>
            {languageChoices.length > 1 && (
              <div className="relative">
                <select className="min-h-11 appearance-none rounded-xl border border-border bg-surface pl-3 pr-8 text-sm font-semibold text-text-main"
                  aria-label={dictionary.language} value={language}
                  onChange={e => { setLanguage(e.target.value); setIndex(0); }}>
                  <option value="">{storefrontText(locale, "Tüm diller", "All languages")}</option>
                  {languageChoices.map(([code, label]) => <option key={code} value={code}>{label}</option>)}
                </select>
                <ChevronDown aria-hidden className="pointer-events-none absolute right-3 top-3.5 size-4 text-text-muted" />
              </div>
            )}
          </div>
        </div>
        <div className={filters ? "-mt-4 mb-3 flex items-center justify-between gap-3 text-sm text-text-muted" : "sr-only"}>
          <p role="status">{!list.length ? (storefrontText(locale, "Belge bulunamadı", "No matching documents"))
            : locale === "pt-br" || locale === "es" ? `${list.length} documento${list.length === 1 ? "" : "s"}` : en ? `${list.length} document${list.length === 1 ? "" : "s"}` : `${list.length} belge`}</p>
          {filters && <button type="button" onClick={clearFilters}
            className="min-h-11 font-semibold text-primary underline underline-offset-4">
            {storefrontText(locale, "Filtreleri temizle", "Clear filters")}
          </button>}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((doc, i) => (
            <button key={doc.id || i} type="button" aria-label={doc.label} aria-haspopup="dialog"
              onClick={() => { setIndex(i); setViewing(true); }}
              className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-border/70 bg-surface text-center shadow-sm transition duration-300 hover:border-primary/30 hover:shadow-xl hover:shadow-surface-inverse/10 focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-1 sm:rounded-3xl">
              <span className="relative block aspect-[5/7] w-full overflow-hidden border-b border-border/70 bg-primary/[0.075]">
                {doc.image?.url ? (
                  <Image src={doc.image.url} alt="" fill sizes="(max-width: 639px) 46vw, (max-width: 1023px) 31vw, 264px"
                    className="object-contain p-3 drop-shadow-[0_8px_10px_hsl(var(--surface-inverse)/0.14)] transition-transform duration-300 motion-safe:group-hover:scale-[1.035] sm:p-5" />
                ) : <FileText className="absolute inset-0 m-auto size-12 text-primary" aria-hidden />}
                <span className="absolute bottom-3 right-3 grid size-10 place-items-center rounded-full bg-surface text-primary opacity-0 shadow-md transition group-hover:opacity-100 group-focus-visible:opacity-100">
                  <ZoomIn aria-hidden className="size-5" />
                </span>
              </span>
              <span className="flex w-full flex-1 flex-col items-center justify-center gap-2 px-2 py-4 sm:px-4 sm:py-5">
                <span className="text-balance text-sm font-bold leading-snug text-text-main [overflow-wrap:anywhere] group-hover:text-primary sm:text-base">{doc.name}</span>
                {doc.lang && <span className="text-xs font-medium text-text-muted">{doc.lang}</span>}
              </span>
            </button>
          ))}
        </div>
      </div>
      {viewing && current && (
        <CertificateViewer documents={list} groupLabel={current.group ? labels[current.group] : dictionary.document}
          index={position} onMove={move} onClose={() => setViewing(false)} />
      )}
    </section>
  );
}
