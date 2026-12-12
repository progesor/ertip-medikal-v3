import { RichText } from "@payloadcms/richtext-lexical/react";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import Link from "next/link";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { localizeInternalHref } from "@/lib/i18n/routing";

type ChairGuideProps = {
  title: string;
  content: Parameters<typeof RichText>[0]["data"];
  buttonText?: string | null;
  buttonLink?: string | null;
};

export async function ChairGuide({ title, content, buttonText, buttonLink }: ChairGuideProps) {
  const locale = await getRequestLocale();
  return (
    <div className="bg-surface-muted/50">
      <div className="container mx-auto max-w-7xl px-4 pb-8 md:pb-12">
        <details className="group border-y border-border">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold text-text-main hover:text-primary [&::-webkit-details-marker]:hidden">
            {title}
            <ChevronDown className="size-5 group-open:rotate-180" aria-hidden />
          </summary>
          <div className="max-w-3xl pb-6 leading-relaxed text-text-muted [&_p+p]:mt-3">
            {content && <RichText data={content} />}
            {buttonLink && buttonText && (
              <Link className="mt-4 inline-flex items-center gap-2 font-semibold text-primary hover:underline" href={localizeInternalHref(buttonLink, locale)}>
                {buttonText}<ArrowUpRight className="size-4" aria-hidden />
              </Link>
            )}
          </div>
        </details>
      </div>
    </div>
  );
}
