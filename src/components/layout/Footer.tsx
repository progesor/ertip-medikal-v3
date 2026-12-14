import { storefrontText } from "@/lib/i18n/storefrontText";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin, Phone, Mail } from "lucide-react";
import { getMenuGroups } from "@/lib/catalog/menu-groups";
import { getPublicFooterSettings } from "@/lib/i18n/publicFooter";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getHomePath, getProductsPath, localizeInternalHref } from "@/lib/i18n/routing";
import { FooterMenu } from "./FooterMenu";
import { contactLink, ActionIcon } from "./FloatingActionButton";

type Entry = { label: string; href: string };
const link = "inline-flex min-h-11 items-center gap-2 text-sm opacity-80 hover:opacity-100 hover:underline underline-offset-4 lg:min-h-[1.875rem]";
const icon = "size-[17px] shrink-0 opacity-80";

function FooterLinks({ items, legal = false }: { items: Entry[]; legal?: boolean }) {
  return (
    <ul className={legal ? "md:flex md:flex-wrap md:gap-x-6" : undefined}>
      {items.map(item => (
        <li key={item.href}>
          <Link href={item.href} prefetch={false} className={legal ? link + " md:text-xs" : link}>
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function creditHref(value?: string | null) {
  try {
    const url = new URL(value || "");
    if (url.protocol === "https:" && !url.username && !url.password) return url.href;
  } catch {
    return undefined;
  }
}

export async function Footer() {
  const locale = await getRequestLocale();
  const { footer, general, contact, socialMedia, floatingAction } = await getPublicFooterSettings(locale);
  const columns = footer?.columns || [];
  const groups = footer?.showProductGroups === false ? [] : await getMenuGroups(locale);
  const company = columns.filter(c => c.blockType === "textColumn");
  const contacts = columns.filter(c => c.blockType === "contactColumn");
  const menus = columns.filter(c => c.blockType === "menuColumn");
  const logo = (typeof general?.whiteLogo === "object" && general.whiteLogo?.url) ||
    (typeof general?.siteLogo === "object" && general.siteLogo?.url);
  const credit = footer?.designCredit?.trim();
  const url = creditHref(footer?.designUrl);
  const whatsapp = floatingAction?.enabled && floatingAction.type === "whatsapp"
    ? contactLink(floatingAction, locale) : "";
  const catalog = getProductsPath(locale);
  const legal: Entry[] = [];
  const sections: { title: string; items: Entry[] }[] = [];
  const seen = new Set<string>();
  function entries(rows?: { url?: string | null; label?: string | null }[] | null) {
    return (rows || []).flatMap(row => {
      if (!row.url?.trim() || !row.label?.trim()) return [];
      const href = localizeInternalHref(row.url, locale);
      if (seen.has(href)) return [];
      seen.add(href);
      return [{ href, label: href === `/${locale}/news` ? storefrontText(locale, "Haberler ve etkinlikler", "News and events") : row.label }];
    });
  }
  if (groups.length) {
    const items = entries(groups.map(group => ({ label: group.label, url: group.href })));
    sections.push({ title: storefrontText(locale, "Ürünler", "Products"), items });
  }
  // Bottom links have priority over duplicate links in the CMS legal column.
  legal.push(...entries(footer?.bottomLinks));
  for (const menu of menus) {
    const title = menu.title?.trim() || "";
    const key = title.toLowerCase();
    const items = entries(menu.links);
    if (["legal", "yasal"].includes(key)) {
      legal.push(...items);
      continue;
    }
    if (["kurumsal", "corporate", "company"].includes(key)) {
      items.unshift(...entries([
        { url: catalog, label: storefrontText(locale, "Tüm ürünler", "All products") },
        { url: "/certificates", label: storefrontText(locale, "Sertifikalar", "Certificates") },
      ]));
    }
    if (items.length) sections.push({ title, items });
  }

  const socials = socialMedia?.length ? (
    <div className="flex flex-wrap gap-x-5">
      {socialMedia.map(social => social.url && (
        <a key={social.id || social.url} href={social.url} target="_blank" rel="noopener noreferrer" className={link}>
          {social.platform} <ArrowUpRight aria-hidden className="size-3.5" />
        </a>
      ))}
    </div>
  ) : null;

  return (
    <footer className="border-t border-surface-inverse-foreground/15 bg-surface-inverse text-surface-inverse-foreground">
      <div className="container mx-auto max-w-7xl px-5 sm:px-6">
        <div className="grid gap-x-9 pt-5 md:grid-cols-2 md:gap-y-5 md:py-7 lg:grid-cols-[1.15fr_1fr_1fr_1.35fr]">
          {(company.length > 0 || socials) && (
            <div className="pb-2 md:pb-0">
              {company.map((column, i) => (
                <div key={column.id || i}>
                  {column.showLogo && logo && (
                    <Link className="inline-flex min-h-11 items-center" href={getHomePath(locale)}>
                      <Image src={logo} alt={storefrontText(locale, "Ertıp Medikal", "Ertıp Medical")} width={180} height={50} className="h-9 w-auto object-contain md:h-10" />
                    </Link>
                  )}
                  {column.text && <p className="my-1 max-w-sm text-pretty text-sm leading-relaxed opacity-80 md:my-2">
                    {/çeyrek asır|quarter century/i.test(column.text)
                      ? storefrontText(locale, "2005’ten bu yana saç ekim aletleri, klinik ekipmanları ve teknik destek.", "Hair transplant instruments, clinical equipment and technical support since 2005.")
                      : column.text}
                  </p>}
                </div>
              ))}
              {socials}
            </div>
          )}
          {contacts.map((column, i) => (
            <div key={column.id || i} className="min-w-0 border-t border-surface-inverse-foreground/15 py-3 text-sm md:border-0 md:py-0 lg:order-last">
              <h2 className="mb-1 text-base font-semibold md:mb-2">{column.title}</h2>
              <div className="flex flex-wrap items-center gap-x-5">
                {column.showPhone && contact?.phone && (
                  <a href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`} className={link}>
                    <Phone aria-hidden className={icon} />{contact.phone}
                  </a>
                )}
                {whatsapp && i === 0 && (
                  <a href={whatsapp} className={link} target="_blank" rel="noopener noreferrer">
                    <ActionIcon type="whatsapp" />WhatsApp
                  </a>
                )}
              </div>
              {column.showEmail && contact?.email && (
                <a href={`mailto:${contact.email}`} className={link + " [overflow-wrap:anywhere]"}>
                  <Mail aria-hidden className={icon} />{contact.email}
                </a>
              )}
              {column.showAddress && contact?.address && (
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`}
                  target="_blank" rel="noopener noreferrer"
                  className="mt-1 flex items-start gap-2.5 leading-relaxed opacity-80 hover:opacity-100 hover:underline">
                  <MapPin aria-hidden className={icon + " mt-0.5"} />
                  <span>{contact.address}
                    <span className="mt-1 flex items-center gap-1 font-medium">
                      {storefrontText(locale, "Haritada aç", "Open in Maps")}<ArrowUpRight aria-hidden className="size-4" />
                    </span>
                  </span>
                </a>
              )}
            </div>
          ))}
          {sections.map((section, i) => (
            <FooterMenu key={i} title={section.title}><FooterLinks items={section.items} /></FooterMenu>
          ))}
        </div>

        <div data-footer-base className="border-surface-inverse-foreground/15 md:flex md:flex-wrap md:items-center md:justify-between md:gap-x-4 md:border-t md:py-2">
          {legal.length > 0 && (
            <FooterMenu title={storefrontText(locale, "Yasal", "Legal")} legal>
              <FooterLinks items={legal} legal />
            </FooterMenu>
          )}
          <div data-footer-end className="flex flex-col gap-1 border-t border-surface-inverse-foreground/15 pt-3 text-xs leading-relaxed md:-order-1 md:border-0 md:pt-0">
            <p className="opacity-70">{footer?.copyright}</p>
          </div>
          {credit && (
            <div data-footer-end className="flex min-h-11 flex-wrap items-center gap-x-1.5 text-xs">
              <span className="opacity-70">{storefrontText(locale, "Web tasarım", "Web design by")}</span>
              {url ? <a href={url} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center gap-1 font-semibold hover:underline">
                {credit}<ArrowUpRight aria-hidden className="size-3.5" />
              </a> : <span className="font-semibold">{credit}</span>}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
