"use client";

import { useSyncExternalStore } from "react";
import type { SiteLocale } from "@/lib/i18n/config";

const mobile = "(max-width: 639px)";
function subscribe(listener: () => void) {
  const query = window.matchMedia(mobile);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

const films = {
  crown: {
    tr: "Crown FUE kontrol paneli ve gövde renkleri. Beyaz 710-001, gri 710-002.",
    en: "Crown FUE controls and finishes. White 710-001 and grey 710-002.",
  },
  forceps: {
    tr: "4 mm uç uzunluğunda iki penset. E20.00-40 kodlu model 40°, E20.00-55 kodlu model 55° açılıdır.",
    en: "Two 4 mm forceps tips. E20.00-40 has a 40° angle and E20.00-55 has a 55° angle.",
  },
  chairs: {
    tr: "Standart kolçak bağlantısı Comfort VIP ve Luxury’de sırttan, Elegance’ta yandandır. Renk örnekleri Elegance modeline aittir.",
    en: "Standard armrests are back-mounted on Comfort VIP and Luxury, side-mounted on Elegance. Upholstery examples show Elegance.",
  },
};

export function filmForSlug(slug: string) {
  if (slug === "ertip-crown-fue-micromotor-for-long-hair") return "crown";
  if (slug === "ertip-implantation-forceps-with-solid-handle") return "forceps";
  if (/^(comfort-vip|luxury|elegance)-hair-transplant-and-aesthetic-treatment-chair$/.test(slug)) return "chairs";
}

export function ShowroomFilm({ film, locale }: { film: keyof typeof films; locale: SiteLocale }) {
  const path = `/showroom/films/${film}-${locale}`;
  const portrait = useSyncExternalStore(subscribe, () => window.matchMedia(mobile).matches, () => false);
  const source = path + (portrait ? "-mobile" : "");
  const description = films[film][locale];
  return <figure className="mx-auto max-w-4xl">
    <video key={source} controls playsInline preload="none" poster={source + ".webp"} aria-label={description}
      className="aspect-[3/4] max-h-[70vh] w-full rounded-2xl bg-surface-inverse object-contain sm:aspect-video">
      <source src={source + ".mp4"} type="video/mp4" />
      <track kind="captions" srcLang={locale} label={locale === "tr" ? "Türkçe" : "English"} src={path + ".vtt"} />
    </video>
    <figcaption className="mt-3 text-sm leading-relaxed text-text-muted">{description}</figcaption>
  </figure>;
}
