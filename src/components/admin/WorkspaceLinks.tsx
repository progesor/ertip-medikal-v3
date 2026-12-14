"use client";

import { Link } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  ArchiveRestore,
  BookOpen,
  Boxes,
  ChevronDown,
  CircleUser,
  ClipboardCheck,
  Contact,
  Database,
  Download,
  Files,
  FolderTree,
  Images,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  MailOpen,
  Menu,
  Newspaper,
  Package,
  Palette,
  Plug,
  Scan,
  Search,
  Settings2,
  ShieldCheck,
  ShoppingBag,
  Tags,
  Users,
  type LucideIcon,
} from "lucide-react";

export type MenuLink = { key: string; href: string; title: string };
const glyph: Record<string, LucideIcon> = {
  home: LayoutDashboard,
  products: Package,
  categories: FolderTree,
  review: ClipboardCheck,
  studio: BookOpen,
  catalogs: Files,
  "catalog-outputs": Download,
  exportProducts: Database,
  pages: LayoutTemplate,
  media: Images,
  "main-menu": Menu,
  news: Newspaper,
  "news-categories": Tags,
  "quote-requests": ShoppingBag,
  inquiries: MailOpen,
  subscribers: Contact,
  "site-settings": Settings2,
  themeSettings: Palette,
  imageOptimization: Scan,
  emailSettings: Mail,
  users: Users,
  roles: ShieldCheck,
  backups: ArchiveRestore,
  "download-logs": Download,
  "payload-mcp-api-keys": Plug,
  account: CircleUser,
};
const norm = (text: string) =>
  text
    .toLocaleLowerCase("tr")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("ı", "i");

export function WorkspaceLinks({ groups }: { groups: { title: string; links: MenuLink[] }[] }) {
  const path = usePathname();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const query = norm(search.trim());
  const active = groups
    .flatMap((g) => g.links)
    .filter((link) => path === link.href || path.startsWith(link.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0];
  const filtered = groups
    .map((group) => ({
      ...group,
      links: group.links.filter(
        (item) => norm(item.title).includes(query) || norm(group.title) === query,
      ),
    }))
    .filter((g) => g.links.length);

  const renderLink = ({ title, key, href }: MenuLink) => {
    const Icon = glyph[key] || Boxes;
    const selected = key === active?.key || path === href;
    return (
      <Link
        key={key}
        className="ep-nav-link"
        href={href}
        prefetch={false}
        aria-current={selected ? "page" : undefined}
        onClick={() => setSearch("")}
      >
        <Icon size={17} aria-hidden />
        {title}
      </Link>
    );
  };
  return (
    <>
      <label className="ep-search">
        <Search size={16} aria-hidden />
        <input
          type="search"
          placeholder="Menüde ara"
          aria-label="Menüde ara"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </label>
      {renderLink({ key: "home", title: "Genel bakış", href: "/admin" })}
      {filtered.map(({ title, links }) => {
        const open =
          Boolean(query) ||
          (expanded[title] ??
            (links.includes(active) || !["Yönetim", "Site ayarları"].includes(title)));
        return (
          <div key={title} className="ep-group">
            <button
              type="button"
              aria-expanded={open}
              disabled={Boolean(query)}
              onClick={() => setExpanded({ ...expanded, [title]: !open })}
            >
              {title}
              <ChevronDown size={14} />
            </button>
            {open && links.map(renderLink)}
          </div>
        );
      })}
      {!filtered.length && <p role="status">Eşleşen menü bulunamadı.</p>}
      {renderLink({ key: "account", title: "Hesabım", href: "/admin/account" })}
    </>
  );
}
