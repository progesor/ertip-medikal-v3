import { StudioArtwork } from "./StudioArtwork";
import { Gutter } from "@payloadcms/ui";
import Image from "next/image";
import Link from "next/link";
import type { ServerProps } from "payload";
import {
  ArrowUpRight,
  ArrowRight,
  BookOpen,
  ChevronRight,
  ClipboardCheck,
  FolderTree,
  Image as Picture,
  LayoutTemplate,
  MessageSquare,
  Newspaper,
  Package,
  Plus,
  ShoppingBag,
  Upload,
} from "lucide-react";
import { currentWorkspace } from "@/access/workspace";
import { isSiteLocale, localeInfo } from "@/lib/i18n/config";
import { thumbnail } from "./mediaPreview";

const collections = [
  { slug: "products", label: "Ürünler", icon: Package },
  { slug: "categories", label: "Kategoriler", icon: FolderTree },
  { slug: "pages", label: "Sayfalar", icon: LayoutTemplate },
  { slug: "media", label: "Medya dosyaları", icon: Picture },
] as const;
const inbox = [
  { slug: "quote-requests", label: "Yeni teklif talebi", value: "new", icon: ShoppingBag },
  { slug: "inquiries", label: "Okunmamış mesaj", value: "unread", icon: MessageSquare },
] as const;
const docTypes = {
  products: ["Ürün", Package],
  pages: ["Sayfa", LayoutTemplate],
  news: ["Haber", Newspaper],
} as const;
const date = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Istanbul",
});

export default async function AdminDashboard(props: ServerProps) {
  const { payload, user } = props;
  if (user?.collection !== "users") return null;
  const { canRead, canCreate, studio, review } = await currentWorkspace(props);
  const code = props.locale?.code;
  const locale = code && isSiteLocale(code) ? code : "tr";
  const scope = { user, locale, overrideAccess: false } as const;
  const path = (slug: string) => "/admin/collections/" + slug + "?locale=" + locale;
  const actions = [
    { allow: canCreate("pages"), name: "Yeni sayfa", slug: "pages/create", icon: LayoutTemplate },
    { allow: canCreate("media"), name: "Dosya yükle", slug: "media/create", icon: Upload },
    { allow: canCreate("news"), name: "Haber ekle", slug: "news/create", icon: Newspaper },
    {
      allow: review,
      name: "Eksik ürün bilgileri",
      slug: "products/icerik-kontrolu",
      icon: ClipboardCheck,
    },
    { allow: studio, name: "Katalog oluştur", slug: "catalogs/studio", icon: BookOpen },
  ].filter((a) => a.allow);
  const [totals, messages, edited] = await Promise.all([
    Promise.all(
      collections
        .filter((c) => canRead(c.slug))
        .map(async (c) => ({
          ...c,
          count: (await payload.count({ ...scope, collection: c.slug })).totalDocs,
        })),
    ),
    Promise.all(
      inbox
        .filter((c) => canRead(c.slug))
        .map(async (c) => ({
          ...c,
          count: (
            await payload.count({
              ...scope,
              collection: c.slug,
              where: { status: { equals: c.value } },
            })
          ).totalDocs,
        })),
    ),
    Promise.all(
      (["products", "pages", "news"] as const).filter(canRead).map(async (slug) => {
        const { docs } = await payload.find({
          ...scope,
          collection: slug,
          depth: 1,
          draft: true,
          limit: 6,
          sort: "-updatedAt",
          select: {
            title: true,
            updatedAt: true,
            _status: true,
            ...(slug === "products" ? { mainImage: true } : slug === "news" ? { image: true } : {}),
          },
        });
        return docs.map((doc) => ({
          slug,
          ...doc,
          photo: thumbnail("mainImage" in doc ? doc.mainImage : "image" in doc ? doc.image : null),
        }));
      }),
    ),
  ]);
  const recent = edited
    .flat()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 6);
  return (
    <Gutter className="ep-home">
      <header className="ep-heading">
        <StudioArtwork prefix="overview" />
        <div>
          <span className="ep-kicker">Genel bakış · {localeInfo[locale].label}</span>
          <h1>{user.firstName ? "Merhaba, " + user.firstName : "Hoş geldiniz"}</h1>
        </div>
        {canCreate("products") && (
          <Link href={path("products/create")} className="ep-primary">
            <Plus size={18} />
            Yeni ürün ekle
          </Link>
        )}
      </header>
      {!totals.length && !messages.length && !actions.length && !edited.length && (
        <section className="ep-panel">
          <h2>Çalışma alanınız</h2>
          <p>
            Size açık bölümlere menüden ulaşabilirsiniz. İhtiyacınız olan bir bölüm görünmüyorsa
            yöneticinizden rolünüzü kontrol etmesini isteyin.
          </p>
        </section>
      )}
      <section className="ep-totals" aria-label="İçerik özeti">
        {totals.map(({ slug, label, count, icon: Icon }) => (
          <Link key={slug} href={path(slug)} prefetch={false}>
            <span className="ep-symbol">
              <Icon size={21} />
            </span>
            <span>
              <small>{label}</small>
              <b>{count.toLocaleString("tr-TR")}</b>
            </span>
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </section>
      <div className="ep-columns">
        {edited.length > 0 && (
          <section className="ep-panel ep-recent">
            <h2>Son düzenlenenler</h2>
            {recent.length === 0 && (
              <p>Kaydettiğiniz ürün, sayfa ve haberleri burada bulabilirsiniz.</p>
            )}
            {recent.map(({ slug, id, title, updatedAt, _status, photo }) => {
              const [label, Icon] = docTypes[slug];
              return (
                <Link href={path(slug + "/" + id)} prefetch={false} key={slug + id}>
                  <span className="ep-photo">
                    {photo ? (
                      <Image src={photo} width={52} height={52} alt="" unoptimized />
                    ) : (
                      <Icon size={20} />
                    )}
                  </span>
                  <span className="ep-title">
                    <strong>{title || "Başlık girilmedi"}</strong>
                    <small>
                      {label} · {date.format(new Date(updatedAt))}
                    </small>
                  </span>
                  <span className="ep-state" data-published={_status === "published"}>
                    {_status === "published" ? "Yayında" : "Taslak"}
                  </span>
                  <ChevronRight size={16} />
                </Link>
              );
            })}
          </section>
        )}
        <aside>
          {messages.length > 0 && (
            <section className="ep-panel ep-inbox">
              <h2>Gelen kutusu</h2>
              {messages.map(({ label, slug, count, value, icon: Icon }) => (
                <Link key={slug} href={path(slug) + "&where[status][equals]=" + value} prefetch={false}>
                  <Icon size={18} />
                  {label}
                  <strong>{count}</strong>
                </Link>
              ))}
            </section>
          )}
          {actions.length > 0 && (
            <section className="ep-panel ep-shortcuts">
              <h2>Hızlı işlemler</h2>
              {actions.map(({ name, icon: Icon, slug }) => (
                <Link href={path(slug)} key={slug} prefetch={false}>
                  <Icon size={17} />
                  {name}
                  <ArrowRight size={15} />
                </Link>
              ))}
            </section>
          )}
        </aside>
      </div>
    </Gutter>
  );
}
