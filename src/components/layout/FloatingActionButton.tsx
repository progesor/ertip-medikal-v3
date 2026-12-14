import { storefrontText } from "@/lib/i18n/storefrontText";
import Link from "next/link";
import { ExternalLink, Mail, Phone } from "lucide-react";
import type { SiteSetting } from "@/payload-types";
import { getRequestLocale } from "@/lib/i18n/requestLocale";
import { getSiteSettings } from "@/lib/i18n/publicFooter";
import { localizeInternalHref } from "@/lib/i18n/routing";
import type { SiteLocale } from "@/lib/i18n/config";
import styles from "./FloatingActionButton.module.css";

type Action = NonNullable<SiteSetting["floatingAction"]>;
type FloatingActionType = NonNullable<Action["type"]>;

function normalizeCustomUrl(value: string) {
  if (value.startsWith("/") && !value.startsWith("//")) {
    return value;
  }

  try {
    const parsed = new URL(value);

    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    return "";
  }

  return "";
}

export function contactLink(settings: Action, locale: SiteLocale) {
  const type = (settings?.type || "whatsapp") as FloatingActionType;
  const phoneNumber = String(settings?.phoneNumber || "").replace(/\D/g, "");
  const message = String(settings?.message || "");
  const email = String(settings?.email || "").trim();
  const customUrl = String(settings?.customUrl || "").trim();

  if (type === "whatsapp") {
    if (!phoneNumber) return "";

    const encodedMessage = encodeURIComponent(message);

    return `https://wa.me/${phoneNumber}${
      encodedMessage ? `?text=${encodedMessage}` : ""
    }`;
  }

  if (type === "phone") {
    return phoneNumber ? `tel:+${phoneNumber}` : "";
  }

  if (type === "email") {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ? `mailto:${email}`
      : "";
  }

  if (type === "custom") {
    const normalized = normalizeCustomUrl(customUrl);
    return normalized.startsWith("/")
      ? localizeInternalHref(normalized, locale)
      : normalized;
  }

  return "";
}

export function ActionIcon({ type }: { type: FloatingActionType }) {
  if (type === "whatsapp") return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M12 1.4a10.55 10.55 0 0 0-9.15 15.8L1.3 22.8l5.72-1.5A10.55 10.55 0 1 0 12 1.4Zm0 1.9a8.65 8.65 0 1 1-4.34 16.14l-.35-.2-3.32.87.9-3.25-.24-.38A8.65 8.65 0 0 1 12 3.3Z" />
      <path d="M8.65 6.98c.35 0 .54.04.7.45l1.04 2.44c.11.27.04.48-.13.72l-.76.94c-.14.18-.16.34-.01.57a7.17 7.17 0 0 0 3.63 3.11c.25.09.43.08.6-.13l1.12-1.4c.17-.22.4-.25.68-.14l2.32 1.1c.32.15.4.3.34.71-.19 1.54-1.57 2.53-3.1 2.42-3.64-.29-8.6-4.94-8.6-8.03 0-1.03.4-1.83 1.07-2.48.26-.24.65-.28 1.1-.28Z" />
    </svg>
  );
  if (type === "phone") return <Phone aria-hidden />;
  if (type === "email") return <Mail aria-hidden />;
  return <ExternalLink aria-hidden />;
}

function getDefaultLabel(type: FloatingActionType, locale: SiteLocale) {
  if (type === "whatsapp") return storefrontText(locale,"WhatsApp ile İletişim","Contact via WhatsApp");
  if (type === "phone") return storefrontText(locale,"Hemen Ara","Call Now");
  if (type === "email") return storefrontText(locale,"E-posta Gönder","Send Email");
  return storefrontText(locale,"İletişime Geç","Contact Us");
}

export async function FloatingActionButton() {
  const locale = await getRequestLocale();
  const { floatingAction: action } = await getSiteSettings(locale);
  if (!action?.enabled) return null;
  const href = contactLink(action, locale);
  if (!href) return null;
  const type = action.type || "whatsapp";
  const label = action.label || getDefaultLabel(type, locale);
  const helper = action.showHelperText && (action.helperText ||
    (storefrontText(locale, "Size nasıl yardımcı olabiliriz?", "How can we help you?")));
  const newTab = action.openInNewTab !== false && !/^(tel:|mailto:)/.test(href);
  return (
    <Link href={href} aria-label={label}
      target={newTab ? "_blank" : undefined} rel={newTab ? "noopener noreferrer" : undefined}
      className={styles.action}
      data-side={action.position || "bottom-right"}
      data-style={type === "whatsapp" ? action.styleMode || "whatsapp" : "theme"}
      data-icon={action.showIcon !== false}
      data-appearance={action.appearance || "pill"}
      data-motion={action.showPulse !== false}>
      <ActionIcon type={type} />
      {action.appearance !== "icon-only" && <span className={styles.label}>{label}</span>}
      {helper && <span className={styles.help}>{helper}</span>}
    </Link>
  );
}
