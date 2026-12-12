import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import type { SiteLocale } from "@/lib/i18n/config";
import { getProductsPath } from "@/lib/i18n/routing";
import { ClinicPoints, CrownFilm } from "./ClinicInteraction";
import styles from "./ClinicHero.module.css";

const placements = [
  { slug: "ertip-crown-fue-micromotor-for-long-hair", x: 16, y: 36, tr: "Crown mikromotor", en: "Crown micromotor" },
  { slug: "ertip-implantation-forceps-with-solid-handle", x: 38, y: 49, tr: "Ekim penseti", en: "Implantation forceps" },
  { slug: "three-shelf-stainless-steel-z-frame-stand", x: 20, y: 70, tr: "Üç raflı Z sehpa", en: "Three-shelf Z stand" },
  { slug: "comfort-vip-hair-transplant-and-aesthetic-treatment-chair", x: 78, y: 32, tr: "Comfort VIP koltuk", en: "Comfort VIP chair" },
];

export async function ClinicHero({ locale }: { locale: SiteLocale }) {
  const en = locale === "en";
  const payload = await getPayload({ config: configPromise });
  const { docs } = await payload.find({
    collection: "products", locale, depth: 0, fallbackLocale: false, limit: placements.length,
    select: { slug: true },
    where: { _status: { equals: "published" }, slug: { in: placements.map(p => p.slug) } },
  });
  const points = placements.filter(p => docs.some(d => d.slug === p.slug)).map(p => ({
    x: p.x, y: p.y, title: p[locale], href: getProductsPath(locale, p.slug)
  }));

  return (
    <section className="bg-surface-muted text-text-main" aria-labelledby="clinic-heading">
      <div className={styles.hero}>
        <div className={styles.copy}>
          <p className="flex items-center gap-3 text-[0.69rem] font-bold uppercase tracking-[0.16em] text-primary">
            <span aria-hidden className="h-px w-8 bg-current" />
            {en ? "Ertip Medical · Since 2005" : "Ertıp Medikal · 2005’ten beri"}
          </p>
          <h1 id="clinic-heading" className={styles.title}>
            {en ? "Hair transplant instruments and clinic equipment" : "Saç ekim aletleri ve klinik ekipmanları"}
          </h1>
          <p className={styles.intro}>
            {en ? "Explore punches, forceps, micromotors and treatment chairs. Request one quote for your selection."
              : "Punch, penset, mikromotor ve koltuk modellerini inceleyin. Seçtiğiniz ürünler için tek seferde teklif alın."}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold lg:mt-7">
            <Link href={getProductsPath(locale)} className="group inline-flex min-h-12 items-center gap-3 rounded-[var(--radius)] bg-primary px-5 text-primary-foreground transition-colors hover:bg-primary/90">
              {en ? "Browse products" : "Ürünleri incele"}
              <ArrowRight aria-hidden className="size-4 motion-safe:transition-transform group-hover:translate-x-1" />
            </Link>
            <CrownFilm locale={locale} />
          </div>
        </div>
        <div className={styles.scene}>
          <picture>
            <source media="(max-width: 600px)" srcSet="/showroom/clinic-768.webp" />
            {/* The scene and its markers share one fixed aspect ratio on every device. */}
            <img className="block size-full" src="/showroom/clinic-1536.webp" width={1536} height={1024}
              alt={en ? "Illustrated clinic with Comfort VIP chair, Crown micromotor, forceps and trolley" : "Comfort VIP koltuk, Crown mikromotor, penset ve sehpanın yer aldığı temsili klinik"}
              fetchPriority="high" />
          </picture>
          {points.length > 0 && <ClinicPoints points={points} locale={locale} />}
        </div>
      </div>
    </section>
  );
}
