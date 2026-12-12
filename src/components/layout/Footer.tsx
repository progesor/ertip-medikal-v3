import { previewContent } from "@/lib/catalog/showroom";
import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getPublicFooterSettings } from "@/lib/i18n/publicFooter";
import { MapPin, Phone, Mail } from "lucide-react";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import {
  getHomePath,
  localizeInternalHref,
} from "@/lib/i18n/routing";

export async function Footer() {
  const locale = await getRequestLocale();
  const settings = await getPublicFooterSettings(locale);

  const { footer, general } = settings;
  const contact = (await previewContent(locale))?.contact ?? settings.contact;
  const columnCount = footer?.columns?.length || 0;

  const gridClasses: Record<number, string> = {
    1: "lg:grid-cols-1 max-w-2xl",
    2: "lg:grid-cols-2",
    3: "lg:grid-cols-3",
    4: "lg:grid-cols-4",
  };
  const gridClass = gridClasses[columnCount as number] || "lg:grid-cols-4";

  return (
    <footer className="bg-surface-inverse text-surface-inverse-foreground/70 pt-20 pb-10 border-t border-surface-inverse-foreground/10">
      <div className="container mx-auto px-4">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 ${gridClass} gap-12 mb-16`}
        >
          {footer?.columns?.map((column: any, index: number) => {
            switch (column.blockType) {
              case "textColumn": {
                const footerLogo =
                  (typeof general?.whiteLogo === "object" && general.whiteLogo?.url) ||
                  (typeof general?.siteLogo === "object" && general.siteLogo?.url);
                return (
                  <div key={index} className="space-y-6">
                    {column.showLogo && footerLogo && (
                      <Link href={getHomePath(locale)}>
                        <Image
                          src={footerLogo}
                          alt="Ertip Medikal"
                          width={180}
                          height={50}
                          className="h-12 w-auto object-contain"
                        />
                      </Link>
                    )}
                    <p className="text-sm leading-relaxed max-w-sm">
                      {typeof column.text === "string" && /çeyrek asır|quarter century/i.test(column.text)
                        ? locale === "en" ? "Hair transplant instruments, clinical equipment and technical support since 2005."
                        : "2005’ten bu yana saç ekim aletleri, klinik ekipmanları ve teknik destek."
                        : column.text}
                    </p>
                  </div>
                );
              }

              case "menuColumn":
                return (
                  <div key={index} className="space-y-6">
                    <h4 className="text-surface-inverse-foreground font-bold uppercase tracking-widest text-sm">
                      {column.title}
                    </h4>
                    <ul className="space-y-3">
                      {["KURUMSAL", "COMPANY", "CORPORATE"].includes(column.title?.toUpperCase()) &&
                        [{url:"/products",label:locale === "en" ? "Product catalog" : "Ürün kataloğu"},
                          {url:"/certificates",label:locale === "en" ? "Certificates" : "Sertifikalar"}]
                          .filter(link => !column.links?.some((entry: {url?: string}) => entry.url?.endsWith(link.url)))
                          .map(link => <li key={link.url}><Link className="text-sm hover:underline" href={localizeInternalHref(link.url,locale)}>{link.label}</Link></li>)}
                      {column.links?.map((item: any, i: number) => (
                        <li key={i}>
                          <Link
                            href={localizeInternalHref(item.url || "#", locale)}
                            className="hover:text-surface-inverse-foreground hover:translate-x-1 transition-all duration-300 inline-block text-sm"
                          >
                            {localizeInternalHref(item.url || "#", locale) === `/${locale}/news` ? (locale === "en" ? "News and events" : "Haberler ve etkinlikler") : item.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );

              case "contactColumn":
                return (
                  <div key={index} className="space-y-6">
                    <h4 className="text-surface-inverse-foreground font-bold uppercase tracking-widest text-sm">
                      {column.title}
                    </h4>
                    <ul className="space-y-4">
                      {column.showAddress && contact?.address && (
                        <li className="flex items-start gap-3 text-sm">
                          <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span>{contact.address.replace("Akar Cd.", "Akar Sok.")}</span>
                        </li>
                      )}
                      {column.showPhone && contact?.phone && (
                        <li className="flex items-center gap-3 text-sm">
                          <Phone className="w-5 h-5 text-primary shrink-0" />
                          <a href={`tel:${contact.phone.replace(/[^\d+]/g,"")}`} className="hover:underline">{contact.phone}</a>
                        </li>
                      )}
                      {column.showEmail && contact?.email && (
                        <li className="flex items-center gap-3 text-sm">
                          <Mail className="w-5 h-5 text-primary shrink-0" />
                          <a href={`mailto:${contact.email}`} className="hover:underline">{contact.email}</a>
                        </li>
                      )}
                    </ul>
                  </div>
                );
              default:
                return null;
            }
          })}
        </div>

        <div className="mt-16 pt-8 border-t border-surface-inverse-foreground/10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 text-sm">
            <div className="flex flex-col md:flex-row items-center gap-4 md:gap-8 text-center md:text-left">
              <p>{footer?.copyright}</p>

              {footer?.bottomLinks && footer.bottomLinks.length > 0 && (
                <div className="flex gap-4 md:gap-6">
                  {footer.bottomLinks.map((link: any, i: number) => (
                    <Link
                      key={i}
                      href={localizeInternalHref(link.url || "#", locale)}
                      className="hover:text-surface-inverse-foreground transition-colors hover:underline underline-offset-4 decoration-primary/50"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {settings.socialMedia && settings.socialMedia.length > 0 && (
              <div className="flex items-center gap-6">
                {settings.socialMedia.map((social: any, idx: number) => (
                  <a
                    key={idx}
                    href={social.url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-surface-inverse-foreground transition-all duration-300 font-medium flex items-center gap-2 group"
                  >
                    <span className="w-1 h-1 bg-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                    {social.platform}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
