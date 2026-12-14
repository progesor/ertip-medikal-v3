import { storefrontText } from "@/lib/i18n/storefrontText";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import Link from "next/link";
import { getPagePath, localizeInternalHref } from "@/lib/i18n/routing";
import React from "react";
import { getPublicFooterSettings } from "@/lib/i18n/publicFooter";
import { quickContactPhones } from "@/lib/contact/phones";
import type { Page } from "@/payload-types";
import { ContactForm } from "@/components/contact/ContactForm";
import { ArrowDown, ArrowUp, ArrowUpRight, Mail, MapPin, PhoneCall, ShieldCheck } from "lucide-react";

function readText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function findPrivacyLink(settings: Awaited<ReturnType<typeof getPublicFooterSettings>>) {
  return settings.footer?.bottomLinks?.find(link => {
    const label = readText(link?.label)?.toLocaleLowerCase("tr-TR") || "";
    return label.includes("kvkk") || label.includes("aydınlatma") || label.includes("data protection") || label.includes("privacy") || label.includes("gizlilik");
  });
}

export async function ContactFormBlock({
  title,
  formTitle,
  description,
  departments,
  quickContact,
  showCertificates = true,
  locationAnchor,
  locationAbove,
  formId = "contact-form",
  first,
}: Extract<NonNullable<Page["layout"]>[number], { blockType: "contactForm" }> & {
  locationAnchor?: string;
  locationAbove?: boolean;
  formId?: string;
  first?: boolean;
}) {
  const locale = await getRequestLocale();
  const settings = await getPublicFooterSettings(locale);

  const Heading = first ? "h1" : "h2";
  const Direction = locationAbove ? ArrowUp : ArrowDown;
  const phones = quickContactPhones(quickContact, settings.contact?.phone);
  const email = readText(quickContact?.email) || readText(settings?.contact?.email);
  const privacyLink = findPrivacyLink(settings);
  const privacyHref = readText(privacyLink?.url);
  const direct = [
    ...phones.map((phone, index) => ({
      ...phone,
      icon: PhoneCall,
      label: index === 0 ? (storefrontText(locale, "Destek hattı", "Support line")) : (storefrontText(locale, "Alternatif hat", "Alternative line")),
    })),
    { icon: Mail, label: storefrontText(locale, "Kurumsal e-posta", "Corporate email"), text: email, href: email && `mailto:${email}` },
  ];
  const note = readText(quickContact?.descriptionText);
  return (
    <section className="bg-surface-muted/50 py-9 md:py-14 lg:py-16">
      <div className="container mx-auto grid max-w-7xl grid-cols-1 items-center gap-7 px-4 lg:grid-cols-12 lg:gap-12 xl:gap-20">
        <div className="contents lg:col-span-5 lg:block lg:min-w-0 lg:space-y-9">
          <div className="min-w-0">
            <Heading className="text-balance text-4xl font-black leading-tight tracking-tight text-text-main md:text-5xl">
              {title || (storefrontText(locale, "Bize ulaşın", "Contact us"))}
            </Heading>
            <p className="mt-4 max-w-prose text-pretty leading-relaxed text-text-muted md:mt-6 md:text-lg">
              {description || (storefrontText(locale, "Ürünlerimiz veya teknik destek için ekibimize ulaşın.", "Contact us about our products or for technical support."))}
            </p>
            <div className="mt-6 grid gap-3 empty:hidden sm:grid-cols-2 sm:max-lg:[&>a:last-child:nth-child(odd)]:col-span-2 lg:mt-9 lg:grid-cols-1 lg:gap-5">
              {direct.map(({ icon: Icon, label, text, href }) => href && text ? (
                <a key={href} href={href} className="group flex min-w-0 items-center gap-3 rounded-3xl border border-border bg-surface p-4 shadow-sm transition hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring motion-safe:hover:-translate-y-0.5 xl:gap-5 xl:p-6">
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground xl:size-14">
                    <Icon className="size-5 xl:size-6" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[0.6875rem] font-bold uppercase tracking-widest text-text-muted">{label}</span>
                    <span className="mt-0.5 block font-extrabold text-text-main [overflow-wrap:anywhere] min-[375px]:text-lg sm:text-base md:text-lg xl:text-xl">{text}</span>
                  </span>
                  <ArrowUpRight aria-hidden className="ml-auto hidden size-5 shrink-0 text-primary/70 lg:block" />
                </a>
              ) : null)}
            </div>
            {locationAnchor && (
              <a href={locationAnchor} className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-primary underline-offset-4 hover:underline lg:mt-4">
                <MapPin className="size-5" aria-hidden />
                {storefrontText(locale, "Adres ve çalışma saatleri", "Address and hours")}
                <Direction className="size-4" aria-hidden />
              </a>
            )}
          </div>
          {showCertificates !== false && (
            <Link href={getPagePath(locale, "certificates")}
              className="group relative order-last block min-w-0 overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground transition hover:shadow-lg focus-visible:ring-2 focus-visible:ring-ring xl:p-8">
              <ShieldCheck aria-hidden strokeWidth={1.1} className="pointer-events-none absolute -bottom-9 -right-6 size-44 -rotate-12 opacity-10" />
              <span className="flex items-center gap-3 text-lg font-bold">
                <ShieldCheck aria-hidden className="size-6 shrink-0" />
                {storefrontText(locale, "Kalite ve şirket belgeleri", "Quality and company documents")}
              </span>
              {note && <span className="mt-3 block text-sm leading-relaxed">{note}</span>}
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 group-hover:underline">
                {storefrontText(locale, "Sertifikaları incele", "View certificates")} <ArrowUpRight aria-hidden className="size-4" />
              </span>
            </Link>
          )}
        </div>
        <div id={formId} className="min-w-0 scroll-mt-24 rounded-3xl border border-border bg-surface p-5 shadow-lg shadow-surface-inverse/5 sm:p-8 lg:col-span-7 xl:p-10">
          <h2 className="text-2xl font-black tracking-tight text-text-main md:text-3xl">{formTitle || (storefrontText(locale, "Talep formu", "Send an inquiry"))}</h2>
          <div aria-hidden className="mb-6 mt-3 h-1.5 w-12 rounded-full bg-primary md:mb-8" />
          <ContactForm
            idPrefix={formId}
            departments={departments ?? undefined}
            privacyLabel={readText(privacyLink?.label)}
            privacyHref={privacyHref ? localizeInternalHref(privacyHref, locale) : undefined}
          />
        </div>
      </div>
    </section>
  );
}
