import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { internalLink, pickedProduct, type Section } from "@/lib/catalog/page-showcase";
import { publicPhoto } from "@/lib/catalog/product-media";
import { ClinicPoints, FilmButton } from "./ClinicInteraction";
import styles from "./ClinicHero.module.css";

export async function ClinicHero({ block, first }: { block: Section<"productScene">; first: boolean }) {
  const locale = await getRequestLocale();
  const { ids } = await getProtectedMediaSnapshot(await getPayload({ config: configPromise }));
  const image = publicPhoto(block.image, ids);
  if (!image) return null;
  const data = typeof block.image === "object" ? block.image : undefined;
  const filmItem = pickedProduct({ product: block.filmProduct, showFilm: true }, locale, ids);
  const points = (block.points ?? []).flatMap(row => {
    const item = pickedProduct(row, locale, ids);
    if (!item) return [];
    return [{ ...item, id: row.id, feature: row.feature, x: row.x, y: row.y }];
  });
  const Heading = first ? "h1" : "h2";
  const href = internalLink(block.buttonLink, locale);
  return (
    <section className="bg-surface-muted text-text-main" aria-label={block.title}>
      <div className={styles.hero}>
        <div className={styles.copy}>
          {block.eyebrow && <p className="flex items-center gap-3 text-[0.69rem] font-bold uppercase tracking-[0.16em] text-primary">
            <span aria-hidden className="h-px w-8 bg-current" />{block.eyebrow}
          </p>}
          <Heading className={styles.title}>{block.title}</Heading>
          {block.description && <p className={styles.intro}>{block.description}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-bold empty:hidden lg:mt-7">
            {href && block.buttonText && <Link href={href} className="group inline-flex min-h-12 items-center gap-3 rounded-[var(--radius)] bg-primary px-5 text-primary-foreground transition-colors hover:bg-primary/90">
              {block.buttonText}<ArrowRight aria-hidden className="size-4 motion-safe:transition-transform group-hover:translate-x-1" />
            </Link>}
            {filmItem?.film && <FilmButton href={filmItem.href} film={filmItem.film} title={filmItem.title} label={block.filmLabel} locale={locale} />}
          </div>
        </div>
        <div className={styles.scene} style={{ aspectRatio: `${data?.width || 3}/${data?.height || 2}` }}>
          <Image src={image.url} alt={image.alt || block.title} fill sizes="(max-width: 767px) 100vw, (max-width: 1600px) 57vw, 912px"
            loading={first ? "eager" : "lazy"} fetchPriority={first ? "high" : "auto"} className={styles.sceneImage} />
          {points.length > 0 && <ClinicPoints points={points} locale={locale} />}
        </div>
      </div>
    </section>
  );
}
