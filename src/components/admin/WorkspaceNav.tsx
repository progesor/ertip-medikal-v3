import { getNavGroups } from "@payloadcms/ui/shared";
import { getTranslation } from "@payloadcms/translations";
import { NavHamburger, NavWrapper } from "@payloadcms/next/client";
import { Link } from "@payloadcms/ui";
import type { ServerProps } from "payload";
import { ExternalLink, LogOut } from "lucide-react";
import { currentWorkspace } from "@/access/workspace";
import { AdminNavHome } from "./AdminBrand";
import { WorkspaceLinks, type MenuLink } from "./WorkspaceLinks";

const sections: [string, string[]][] = [
  [
    "Ürün kataloğu",
    ["products", "categories", "review", "studio", "catalogs", "catalog-outputs", "exportProducts"],
  ],
  ["İçerik", ["pages", "media", "main-menu", "news", "news-categories"]],
  ["Müşteriler", ["quote-requests", "inquiries", "subscribers"]],
  ["Site ayarları", ["site-settings", "themeSettings", "imageOptimization", "emailSettings"]],
  ["Yönetim", ["users", "roles", "backups", "download-logs", "payload-mcp-api-keys"]],
];
const names: Record<string, string> = {
  products: "Ürünler",
  categories: "Kategoriler",
  media: "Medya kütüphanesi",
  "main-menu": "Site menüsü",
  "news-categories": "Haber kategorileri",
  news: "Haber ve duyurular",
  "catalog-outputs": "Katalog dosyaları",
  "site-settings": "Genel ayarlar",
  themeSettings: "Görünüm",
  imageOptimization: "Görsel optimizasyonu",
  subscribers: "Bülten aboneleri",
  "payload-mcp-api-keys": "MCP bağlantıları",
  inquiries: "İletişim mesajları",
  "quote-requests": "Teklif talepleri",
};

export async function WorkspaceNav(props: ServerProps) {
  const { permissions, visibleEntities, payload, i18n, locale } = props;
  const access = await currentWorkspace(props);
  const items = new Map<string, MenuLink>();
  if (permissions && visibleEntities) {
    for (const group of getNavGroups(permissions, visibleEntities, payload.config, i18n)) {
      for (const { slug, type, label } of group.entities) {
        if (slug === "users" && !access.backups) continue;
        items.set(slug, {
          key: slug,
          title: names[slug] || getTranslation(label, i18n),
          href: "/admin/" + type + "/" + slug,
        });
      }
    }
  }
  const custom = (
    key: "review" | "studio" | "backups" | "exportProducts",
    title: string,
    path: string,
  ) => {
    if (access[key]) items.set(key, { key, title, href: "/admin/collections/" + path });
  };
  custom("review", "İçerik kontrolü", "products/icerik-kontrolu");
  custom("studio", "Katalog oluştur", "catalogs/studio");
  custom("exportProducts", "Ürün bilgi bankası", "products/disa-aktar");
  custom("backups", "Yedekleme ve taşıma", "users/yedekler");
  const groups = sections
    .map(([title, keys]) => ({
      title,
      links: keys.flatMap((key) => {
        const link = items.get(key);
        items.delete(key);
        return link ? [link] : [];
      }),
    }))
    .filter((group) => group.links.length);
  if (items.size) groups.push({ title: "Diğer araçlar", links: [...items.values()] });
  return (
    <NavWrapper baseClass="nav">
      <nav className="nav__wrap ep-nav" aria-label="Yönetim menüsü">
        <AdminNavHome />
        <WorkspaceLinks groups={groups} />
        <div className="nav__controls ep-nav-end">
          <a href={"/" + (locale?.code || "tr")} target="_blank" rel="noreferrer">
            Siteyi aç <ExternalLink size={15} />
          </a>
          <Link href={"/admin" + payload.config.admin.routes.logout} prefetch={false}>
            <LogOut size={15} />
            Çıkış
          </Link>
        </div>
      </nav>
      <div className="nav__header">
        <div className="nav__header-content">
          <NavHamburger baseClass="nav" />
        </div>
      </div>
    </NavWrapper>
  );
}
