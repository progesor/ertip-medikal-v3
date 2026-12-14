import { storefrontText } from "@/lib/i18n/storefrontText";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { RichText } from "@payloadcms/richtext-lexical/react";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import type { Section } from "@/lib/catalog/page-showcase";
import { publicPhoto } from "@/lib/catalog/product-media";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getHomePath, localizeInternalHref } from "@/lib/i18n/routing";
import { cn } from "@/lib/utils";
import { featureIcons } from "./FeaturesBlock";
import { mediaTextRatio } from "./MediaTextBlock";
import styles from "./CorporateSections.module.css";

type HeadingProps = {
  eyebrow?: string | null;
  title?: string | null;
  subtitle?: string | null;
};

export function ProfileHeading({ eyebrow, title, subtitle }: HeadingProps) {
  return (
    <div className="max-w-3xl">
      {eyebrow && <p className={styles.kicker}>{eyebrow}</p>}
      {title && <h2 className={styles.title}>{title}</h2>}
      {subtitle && <p className="mt-4 max-w-2xl text-pretty leading-relaxed text-text-muted">{subtitle}</p>}
    </div>
  );
}

async function Actions({ buttons }: { buttons: Section<"hero">["buttons"] }) {
  const locale = await getRequestLocale();
  if (!buttons?.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
      {buttons.map(({ id, link, label, style }, index) => link && label && (
        <Link key={id || index} href={localizeInternalHref(link, locale)}
          className={cn("group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-semibold transition-colors max-[420px]:flex-auto min-[421px]:px-4 sm:px-6",
            index === 0 && style !== "outline"
              ? "border-white bg-white text-slate-950 hover:border-sky-100 hover:bg-sky-100"
              : "border-white/50 hover:border-white hover:bg-white/10")}>
          {label}
          {index === 0 && <ArrowRight aria-hidden className="size-4 motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />}
        </Link>
      ))}
    </div>
  );
}

export async function ProfileCover({ block, pageTitle, skyline }: {
  block: Section<"hero">;
  pageTitle?: string;
  skyline: boolean;
}) {
  const locale = await getRequestLocale();
  const restricted = block.backgroundImage
    ? (await getProtectedMediaSnapshot(await getPayload({ config: configPromise }))).ids
    : undefined;
  const photo = publicPhoto(block.backgroundImage, restricted);
  const mobile = publicPhoto(block.mobileBackgroundImage, restricted);
  const showSkyline = !photo && skyline;
  const caption = typeof block.backgroundImage === "object" && block.backgroundImage?.caption?.trim();
  const focus = { objectPosition: block.imageFocus || "center" };
  return (
    <section id={block.section?.anchor || undefined} className={styles.cover}>
      {showSkyline && <div aria-hidden className={styles.strait} />}
      <div className={cn(styles.frame, styles.intro, showSkyline && styles.withArt, photo && styles.photoIntro)}>
        {block.showBreadcrumb && pageTitle && (
          <nav aria-label={storefrontText(locale, "Sayfa yolu", "Breadcrumb")}
            className="flex items-center gap-2 pb-8 text-sm text-white/80 sm:pb-12">
            <Link className="hover:text-white hover:underline" href={getHomePath(locale)}>{storefrontText(locale, "Anasayfa", "Home")}</Link>
            <ChevronRight aria-hidden className="size-3.5" />
            <span aria-current="page">{pageTitle}</span>
          </nav>
        )}
        <div className={skyline || photo ? styles.introCopy : "max-w-3xl"}>
          {block.eyebrow && <p className={styles.kicker}>{block.eyebrow}</p>}
          <h1 className="text-balance text-[clamp(2rem,4.1vw,3.75rem)] font-semibold leading-[1.1] tracking-[-0.04em]">{block.heading}</h1>
          {block.subheading && <p className="mt-5 max-w-xl text-pretty leading-relaxed text-white/95 md:text-lg md:leading-relaxed">{block.subheading}</p>}
          {block.buttons?.length ? <div className="mt-7"><Actions buttons={block.buttons} /></div> : null}
        </div>
      </div>
      {photo && (
        <figure className={styles.coverPhoto} data-overlay={block.overlayOpacity}>
          <Image src={photo.url} alt={photo.alt || ""} fill
            className={cn("object-cover", mobile && "max-md:hidden")} style={focus}
            sizes="(max-width: 767px) 100vw, 60vw" loading="eager" fetchPriority="high" />
          {mobile && (
            <Image src={mobile.url} alt={mobile.alt || photo.alt || ""} fill className="object-cover md:hidden"
              sizes="100vw" style={focus} loading="eager" />
          )}
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      )}
    </section>
  );
}

async function More({ link, linkText }: { link?: string | null; linkText?: string | null }) {
  if (!link || !linkText) return null;
  const locale = await getRequestLocale();
  return <Link className="mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-primary hover:underline"
    href={localizeInternalHref(link, locale)}>{linkText}<ArrowRight aria-hidden className="size-4" /></Link>;
}

export async function ProfileStory({ block }: { block: Section<"mediaText"> }) {
  const photo = block.image && publicPhoto(block.image, (await getProtectedMediaSnapshot(await getPayload({ config: configPromise }))).ids);
  const highlight = block.highlight && <p className={styles.highlight}>{block.highlight}</p>;
  return (
    <section className={cn(styles.frame, styles.space)}>
      <div className={cn(styles.story, !photo && styles.noArt, block.imagePosition === "right" && styles.reverse)}>
        <div className={styles.headline}><ProfileHeading eyebrow={block.eyebrow} title={block.title} /></div>
        {photo && (
          <div className={styles.portrait}>
            <div className="relative overflow-hidden rounded-2xl bg-surface-muted"
              style={{ aspectRatio: block.imageRatio ? mediaTextRatio(block.imageRatio, block.image) : "4 / 5" }}>
              <Image src={photo.url} alt={photo.alt || ""} fill sizes="(min-width: 1280px) 465px, (min-width: 900px) 40vw, 90vw"
                className={block.imageFit === "contain" ? "object-contain" : "object-cover"} />
            </div>
          </div>
        )}
        <div className={styles.copy}>
          <RichText data={block.content} />
          <More link={block.buttonLink} linkText={block.buttonText} />
        </div>
        {highlight}
      </div>
    </section>
  );
}

export function ProfileNumbers({ block }: { block: Section<"stats"> }) {
  if (!block.stats?.length) return null;
  return (
    <section id={block.section?.anchor || undefined} className="border-y border-border bg-surface-muted">
      <div className={cn(styles.frame, "py-9 md:py-12")}>
        {block.eyebrow && <p className={styles.kicker}>{block.eyebrow}</p>}
        {block.title && <h2 className="text-center text-base font-semibold">{block.title}</h2>}
        {block.subtitle && <p className="mt-2 text-center text-text-muted">{block.subtitle}</p>}
        <dl className={cn(styles.numbers, block.showDividers && styles.divided)}>
          {block.stats.map(({ id, label, note, prefix, value, suffix }, i) => (
            <div key={id || i} className="flex min-w-0 flex-col items-center gap-2 px-2 text-center">
              <dt className="text-pretty text-sm text-text-muted">{label}</dt>
              <dd className="order-first text-balance text-[clamp(1.5rem,3vw,2.75rem)] font-semibold leading-tight tracking-tight text-primary">
                {prefix}{value}{suffix}
              </dd>
              {note && <dd className="text-sm text-text-muted">{note}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export function ProfileValues({ block }: { block: Section<"features"> }) {
  if (!block.features?.length) return null;
  return (
    <section id={block.section?.anchor || undefined} className="bg-surface-muted">
      <div className={cn(styles.frame, styles.space, "grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-16")}>
        <ProfileHeading {...block} />
        <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2 sm:gap-y-10">
          {block.features.map((item, index) => {
            const Icon = featureIcons[item.icon || "star"] || featureIcons.star;
            return (
              <div key={item.id || index} className="flex items-start gap-4 border-t border-primary/20 pt-5">
                <Icon aria-hidden className="mt-0.5 size-6 shrink-0 text-primary" strokeWidth={1.6} />
                <div>
                  {item.featureDescription ? (
                    <>
                      <h3 className="text-lg font-semibold tracking-tight">{item.featureTitle}</h3>
                      <p className={styles.detail}>{item.featureDescription}</p>
                    </>
                  ) : <p className="text-pretty leading-relaxed text-text-main/90">{item.featureTitle}</p>}
                  <More {...item} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ProfileTimeline({ block }: { block: Section<"timeline"> }) {
  if (!block.items?.length) return null;
  return (
    <section id={block.section?.anchor || undefined} className={cn(styles.frame, styles.space)}>
      <ProfileHeading {...block} />
      <ol className={styles.milestones}>
        {block.items.map((item, index) => (
          <li key={item.id || index} className={item.highlight ? styles.current : undefined}>
            <p className="text-sm font-semibold text-primary">{item.dateLabel}</p>
            <h3 className="mt-2 text-pretty text-lg font-semibold leading-snug tracking-tight">{item.itemTitle}</h3>
            {item.description && <p className={styles.detail}>{item.description}</p>}
            <More {...item} />
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ProfileContact({ block }: { block: Section<"cta"> }) {
  const buttons = block.buttons?.length ? block.buttons : block.buttonText && block.buttonLink
    ? [{ label: block.buttonText, link: block.buttonLink }]
    : null;
  return (
    <section id={block.section?.anchor || undefined} className={cn(styles.frame, "pb-14 md:pb-24")}>
      <div className={cn(styles.cover, "grid items-center gap-7 rounded-2xl p-6 sm:p-10 lg:grid-cols-[1fr_auto] xl:p-14")}>
        <div>
          {block.eyebrow && <p className={styles.kicker}>{block.eyebrow}</p>}
          <h2 className={cn(styles.title, "max-w-[24ch]")}>{block.title}</h2>
          {block.description && <p className="mt-4 max-w-xl leading-relaxed text-white/85">{block.description}</p>}
          {block.trustNote && <p className="mt-2 text-sm text-white/80">{block.trustNote}</p>}
        </div>
        <div className="lg:max-w-md"><Actions buttons={buttons} /></div>
      </div>
    </section>
  );
}
