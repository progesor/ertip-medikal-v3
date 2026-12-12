import { getRequestLocale } from "@/lib/i18n/requestLocale";
import Link from "next/link";
import { getPagePath, localizeInternalHref } from "@/lib/i18n/routing";
import React from "react";
import { getPublicFooterSettings } from "@/lib/i18n/publicFooter";
import { ContactForm } from "@/components/contact/ContactForm";
import { ArrowUpRight, Mail, MapPin, PhoneCall, FileCheck2 } from "lucide-react";

function readText(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

function findPrivacyLink(settings: any) {
  const links = Array.isArray(settings?.footer?.bottomLinks)
    ? settings.footer.bottomLinks
    : [];

  const privacyLink = links.find((link: any) => {
    const label = readText(link?.label)?.toLocaleLowerCase("tr-TR") || "";
    return label.includes("kvkk") || label.includes("aydınlatma") || label.includes("data protection") || label.includes("privacy") || label.includes("gizlilik");
  });

  return privacyLink;
}

export async function ContactFormBlock({
  title,
  formTitle,
  description,
  departments,
  quickContact,
  showCertificates = true,
  locationAnchor,
  formId = "contact-form",
  first,
}: any) {
  const locale = await getRequestLocale();
  const en = locale === "en";
  const settings = await getPublicFooterSettings(locale);

  const Heading = first ? "h1" : "h2";
  const phone = readText(quickContact?.phone) || readText(settings?.contact?.phone);
  const email = readText(quickContact?.email) || readText(settings?.contact?.email);
  const privacyLink = findPrivacyLink(settings);
  const privacyHref = readText(privacyLink?.url);
  const phoneHref = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined;

  const direct = [
    { icon: PhoneCall, text: phone, href: phoneHref },
    { icon: Mail, text: email, href: email && `mailto:${email}` },
    { icon: MapPin, text: en ? "Address and hours" : "Adres ve çalışma saatleri", href: locationAnchor },
  ];
  return (
    <section className="bg-surface-muted/50 py-7 md:py-12 lg:py-16">
      <div className="container mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 px-4 lg:grid-cols-12 lg:gap-x-16">
        <div className="min-w-0 lg:col-span-5 lg:pt-6">
          <Heading className="text-balance text-3xl font-bold leading-tight tracking-tight text-text-main md:text-5xl">
            {title || (en ? "Contact us" : "Bize ulaşın")}
          </Heading>
          <p className="mt-3 max-w-prose text-pretty leading-relaxed text-text-muted md:mt-5 md:text-lg">
            {description || (en ? "Contact us about products, distribution or technical support."
              : "Ürünler, bayilik veya teknik destek için ekibimize ulaşın.")}
          </p>
          <div className="mt-5 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-surface empty:hidden lg:mt-8">
            {direct.map(({ icon: Icon, text, href }) => href && text ? (
              <a key={href} href={href} className="group flex min-h-12 items-center gap-3 px-4 py-3 text-sm font-semibold text-text-main transition-colors hover:bg-surface-muted hover:text-primary md:gap-4 md:px-5 md:py-4 md:text-base">
                <Icon className="size-5 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0 [overflow-wrap:anywhere]">{text}</span>
                <ArrowUpRight aria-hidden className={`ml-auto size-4 shrink-0 text-primary ${href === locationAnchor ? "rotate-[135deg]" : ""}`} />
              </a>
            ) : null)}
          </div>
        </div>
        <div id={formId} className="min-w-0 scroll-mt-24 rounded-3xl border border-border bg-surface p-4 shadow-sm sm:p-6 lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1 xl:p-9">
          <h2 className="mb-5 text-2xl font-bold tracking-tight text-text-main">{formTitle || (en ? "Send an inquiry" : "Talep formu")}</h2>
          <ContactForm
            idPrefix={formId}
            departments={departments}
            privacyLabel={readText(privacyLink?.label)}
            privacyHref={privacyHref ? localizeInternalHref(privacyHref, locale) : undefined}
          />
        </div>
        {showCertificates !== false && (
          <div className="min-w-0 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:self-start">
            <Link href={getPagePath(locale, "certificates")} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
              <FileCheck2 aria-hidden className="size-5" />
              {en ? "View certificates" : "Sertifikaları incele"} <ArrowUpRight aria-hidden className="size-4" />
            </Link>
            {readText(quickContact?.descriptionText) && <p className="max-w-prose text-sm leading-relaxed text-text-muted">{quickContact.descriptionText}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
