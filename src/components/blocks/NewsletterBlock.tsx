import { NewsletterFormClient } from "./NewsletterFormClient";
import type { Page } from "@/payload-types";

type Newsletter = Extract<NonNullable<Page["layout"]>[number], { blockType: "newsletter" }>;

export function NewsletterBlock({ title, description, buttonText }: Newsletter) {
  return (
    <section className="bg-surface-inverse py-5 text-surface-inverse-foreground md:py-6">
      <div className="container mx-auto grid max-w-7xl items-center gap-3 px-5 sm:px-6 lg:grid-cols-[1fr_minmax(24rem,0.9fr)] lg:gap-12">
        <div>
          <h2 className="text-xl font-semibold md:text-2xl tracking-tight">{title}</h2>
          {description && <p className="mt-1.5 text-sm leading-relaxed opacity-80">{description}</p>}
        </div>
        <NewsletterFormClient buttonText={buttonText} />
      </div>
    </section>
  );
}
