import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { internalLink, type Section } from "@/lib/catalog/page-showcase";

export async function ActionGuide({ block }: { block: Section<"actionGuide"> }) {
  const locale = await getRequestLocale();
  const href = internalLink(block.buttonLink, locale);
  const links = block.links?.flatMap(item => {
    const url = internalLink(item.buttonLink, locale);
    return url && item.buttonText ? [{ url, text: item.buttonText, id: item.id }] : [];
  }) ?? [];
  return (
    <section className="bg-surface-inverse text-surface-inverse-foreground">
      <div className={`container mx-auto grid max-w-7xl gap-8 px-5 py-7 sm:px-6 md:gap-12 md:py-10 ${links.length ? "md:grid-cols-[3fr_2fr]" : ""}`}>
        <div className="max-w-2xl">
          {block.eyebrow && <p className="mb-3 text-xs font-bold uppercase tracking-widest">{block.eyebrow}</p>}
          <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{block.title}</h2>
          {block.description && <p className="mt-3 leading-relaxed">{block.description}</p>}
          {!!block.steps?.length && <ol className="mt-4 space-y-2">
            {block.steps.map((step, i) => (
              <li key={step.id || i} className="flex items-baseline gap-4 text-pretty">
                <span aria-hidden className="font-mono text-sm opacity-75">0{i+1}</span>{step.text}
              </li>
            ))}
          </ol>}
          {href && block.buttonText && <Link className="mt-5 inline-flex min-h-12 items-center gap-4 rounded-[var(--radius)] bg-background px-5 text-sm font-bold text-text-main hover:bg-surface-muted" href={href}>
            {block.buttonText}<ArrowUpRight className="size-4" aria-hidden />
          </Link>}
        </div>
        {links.length > 0 && (
          <nav className="md:border-l md:border-surface-inverse-foreground/20 md:pl-10 lg:pl-14" aria-label={block.linksTitle || block.title}>
            {block.linksTitle && <h2 className="mb-3 text-2xl font-bold tracking-tight md:text-3xl">{block.linksTitle}</h2>}
            {links.map(item => (
              <Link key={item.id || item.url} href={item.url}
                className="flex items-center justify-between gap-2 border-b border-surface-inverse-foreground/20 py-3.5 font-medium hover:underline">
                {item.text}<ArrowUpRight className="size-5" aria-hidden />
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
