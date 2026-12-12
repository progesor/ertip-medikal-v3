import { getResolvedUiDictionary } from "@/lib/i18n/resolvedUiDictionary";
import { stageSizes } from "@/lib/imageOptimization/display";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getPayload } from "payload";
import configPromise from "@payload-config";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getProtectedMediaSnapshot } from "@/lib/security/protectedMedia";
import { type Section, internalLink, pickedProduct } from "@/lib/catalog/page-showcase";
import { FilmButton } from "./ClinicInteraction";
import styles from "./ProductStage.module.css";

export async function ProductStage({ block }: { block: Section<"productStage"> }) {
  const locale = await getRequestLocale();
  const { ids } = await getProtectedMediaSnapshot(await getPayload({ config: configPromise }));
  const items = (block.items ?? []).flatMap(row => {
    const item = pickedProduct(row, locale, ids);
    return item ? [{ ...item, key: row.id || item.href }] : [];
  });
  if (!items.length) return null;
  const { viewProduct: open } = (await getResolvedUiDictionary(locale)).showcase;
  const href = internalLink(block.buttonLink, locale);
  const spotlight = block.display === "spotlight";
  const compact = block.display === "compact";
  const singleCompact = compact && items.length === 1;
  const intro = (
    <div className="flex flex-wrap items-end justify-between gap-3 empty:hidden">
      <div className="max-w-2xl empty:hidden">
        {block.eyebrow && <p className="mb-3 flex items-center gap-3 text-xs font-bold uppercase tracking-[.15em]">
          <span className="h-px w-8 bg-current" aria-hidden />{block.eyebrow}
        </p>}
        {block.title && <h2 className="text-balance text-3xl font-bold leading-tight tracking-tight md:text-4xl">{block.title}</h2>}
        {block.description && <p className="mt-3 text-pretty leading-relaxed opacity-85">{block.description}</p>}
      </div>
      {href && block.buttonText && <Link className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold hover:underline" href={href}>
        {block.buttonText}<ArrowUpRight className="size-4" aria-hidden />
      </Link>}
    </div>
  );
  const Heading = block.title ? "h3" : "h2";

  if (spotlight) return (
    <section className="bg-surface-inverse text-surface-inverse-foreground">
      {items.map((item, index) => (
        <div key={item.key} className="container relative isolate mx-auto grid max-w-7xl items-center overflow-hidden px-4 md:min-h-[23rem] md:grid-cols-[42fr_58fr] lg:min-h-[27rem] xl:min-h-[31rem]">
          {item.image && <div className={item.panoramic ? styles.panorama : styles.photo}>
            <Image src={item.image} alt="" fill sizes="(max-width: 1280px) 100vw, 1280px" className="object-contain" />
          </div>}
          <div className={`relative min-w-0 py-9 [overflow-wrap:anywhere] md:py-14 ${!item.image ? "md:col-span-2" : "max-md:pt-4"}`}>
            {!index && intro}
            <Heading className="mt-3 text-balance text-4xl font-bold leading-[1.06] tracking-[-.045em] lg:text-6xl">{item.title}</Heading>
            {item.description && <p className="mt-4 max-w-md text-pretty leading-relaxed opacity-90 lg:text-lg">{item.description}</p>}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Link href={item.href} className="inline-flex min-h-12 items-center gap-3 rounded-[var(--radius)] bg-background px-5 text-sm font-bold text-text-main hover:bg-surface-muted">
                {open} <ArrowRight className="size-4" aria-hidden />
              </Link>
              {item.film && <FilmButton href={item.href} film={item.film} title={item.title} locale={locale} />}
            </div>
          </div>
        </div>
      ))}
    </section>
  );

  const columns = items.length === 1 ? "max-w-2xl" : items.length === 2 || items.length === 4
    ? "md:grid-cols-2" : "md:grid-cols-3";
  return (
    <section className={compact ? "bg-surface-muted/50 text-text-main" : "bg-background text-text-main"}>
      <div className="container mx-auto max-w-7xl space-y-6 px-4 py-10 lg:space-y-8 lg:py-14">
        {intro}
        <div className={`grid gap-5 lg:gap-7 ${columns}`}>
          {items.map(item => (
            <article key={item.key} className="flex min-w-0 flex-col [overflow-wrap:anywhere]">
              <Link href={item.href} className={compact && item.image
                ? `group grid grid-cols-[32%_1fr] items-center gap-4 rounded-2xl border border-border/60 bg-background p-2.5 hover:border-primary/40 md:p-3 ${singleCompact ? "" : "md:block"}`
                : "group block"}>
                {item.image && <div className={`relative overflow-hidden rounded-xl bg-surface-muted ${compact ? "aspect-square md:aspect-[3/2]" : "aspect-[3/2]"}`}>
                  <Image src={item.image} alt="" fill sizes={singleCompact ? "(max-width: 700px) 32vw, 214px" : stageSizes(items.length, compact)}
                    className={compact ? "object-contain" : "object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105"} />
                </div>}
                <div className={singleCompact ? "pr-2" : compact ? "py-1 md:px-1 md:pt-4" : "pt-4"}>
                  <Heading className="flex items-center justify-between gap-1 text-pretty text-lg font-semibold tracking-tight group-hover:text-primary lg:text-xl">
                    {item.title}<ArrowUpRight className="size-5 shrink-0 text-primary" aria-hidden />
                  </Heading>
                  {item.description && <p className="mt-1.5 text-pretty text-sm leading-relaxed text-text-muted lg:text-base">{item.description}</p>}
                </div>
              </Link>
              {item.film && <div className="mt-auto pt-2 text-primary">
                <FilmButton href={item.href} locale={locale} title={item.title} film={item.film} compact />
              </div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
