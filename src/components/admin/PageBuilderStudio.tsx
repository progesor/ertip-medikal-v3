"use client";

import {
  BarChart3,
  Blocks,
  FileText,
  Image,
  LayoutTemplate,
  MousePointerClick,
  Newspaper,
  PackageSearch,
  ShieldCheck,
} from "lucide-react";
import { useFormFields } from "@payloadcms/ui";

type FormField = {
  value?: unknown;
};

type BlockRow = {
  blockName?: string;
  blockType?: string;
  heading?: string;
  title?: string;
  eyebrow?: string;
  items?: { title?: string }[];
  firstItem?: string;
};

const blockConfig = {
  certificateGrid: { icon: ShieldCheck, label: "Sertifika" },
  productScene: { icon: LayoutTemplate, label: "Etkileşimli ürün sahnesi" },
  visualGuide: { icon: Image, label: "Teknik görsel ve karşılaştırma" },
  productStage: { icon: PackageSearch, label: "Ürün tanıtımı ve film" },
  actionGuide: { icon: MousePointerClick, label: "Adımlar ve bağlantılar" },
  contactForm: { icon: MousePointerClick, label: "Talep" },
  content: { icon: FileText, label: "Metin" },
  cta: { icon: MousePointerClick, label: "Eylem çağrısı" },
  faq: { icon: FileText, label: "SSS" },
  featuredProducts: { icon: PackageSearch, label: "Ürün vitrini" },
  features: { icon: Blocks, label: "Özellik" },
  gallery: { icon: Image, label: "Galeri" },
  hero: { icon: LayoutTemplate, label: "Kapak" },
  heroSlider: { icon: Image, label: "Kayan kapak" },
  location: { icon: LayoutTemplate, label: "Konum" },
  logoSlider: { icon: ShieldCheck, label: "Logo bandı" },
  timeline: { icon: BarChart3, label: "Zaman çizelgesi" },
  mediaText: { icon: LayoutTemplate, label: "Görsel ve metin" },
  videoMedia: { icon: Image, label: "Video" },
  productCategoryShowcase: { icon: PackageSearch, label: "Kategori vitrini" },
  newsFeed: { icon: Newspaper, label: "Haber" },
  newsletter: { icon: MousePointerClick, label: "Bülten" },
  process: { icon: BarChart3, label: "Süreç" },
  stats: { icon: BarChart3, label: "Rakam" },
  team: { icon: Blocks, label: "Ekip" },
  testimonial: { icon: FileText, label: "Yorum" },
} as const;

const asText = (value: unknown) =>
  typeof value === "string" && value.trim() ? value.trim() : "";

const asRows = (value: unknown): BlockRow[] => (Array.isArray(value) ? value : []);

const rowsFromFields = (fields: Record<string, FormField>) => {
  const rows: Record<number, BlockRow> = {};

  Object.entries(fields).forEach(([path, field]) => {
    const match = path.replace(/\.items\.0\.title$/, ".firstItem").match(/^layout\.(\d+)\.(blockName|blockType|heading|title|eyebrow|firstItem)$/);
    if (!match) return;

    const index = Number(match[1]);
    const key = match[2] as keyof BlockRow;
    rows[index] = {
      ...(rows[index] || {}),
      [key]: asText(field.value),
    };
  });

  return Object.keys(rows)
    .map(Number)
    .sort((a, b) => a - b)
    .map((index) => rows[index]);
};

export function PageBuilderStudio() {
  const data = useFormFields(([fields]) => {
    const get = (path: string) => fields[path] as FormField | undefined;
    const layoutValue = asRows(get("layout")?.value);
    const layout = layoutValue.length ? layoutValue : rowsFromFields(fields);
    const types = layout.reduce<Record<string, number>>((acc, row) => {
      const type = row.blockType || "content";
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    return {
      layout,
      title: asText(get("title")?.value),
      types,
    };
  });

  return (
    <section className="ertip-studio ertip-page-studio" aria-label="Sayfa düzeni">
      <div className="ertip-studio__header">
        <span>Sayfa düzeni</span>
        <strong>{data.title || "Yeni sayfa"}</strong>
      </div>

      <div className="ertip-studio__stats">
        <span>
          <strong>{data.layout.length}</strong>
          <small>Bölüm</small>
        </span>
        <span>
          <strong>{Object.keys(data.types).length}</strong>
          <small>Bölüm türü</small>
        </span>
        <span>
          <strong>{(data.types.heroSlider || 0) + (data.types.hero || 0)}</strong>
          <small>Kapak bölümü</small>
        </span>
      </div>

      <div className="ertip-page-map">
        {data.layout.length ? (
          data.layout.map((row, index) => {
            const type = row.blockType || "content";
            const config =
              blockConfig[type as keyof typeof blockConfig] || blockConfig.content;
            const Icon = config.icon;
            const title =
              row.blockName || row.title || row.heading || row.items?.[0]?.title || row.firstItem || row.eyebrow || config.label;

            return (
              <article key={`${type}-${index}`} className="ertip-page-map__item">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <Icon size={16} />
                <div>
                  <strong>{title}</strong>
                  <small>{config.label}</small>
                </div>
              </article>
            );
          })
        ) : (
          <article className="ertip-page-map__empty">
            <Blocks size={18} />
            <strong>Henüz bölüm eklenmedi</strong>
          </article>
        )}
      </div>
    </section>
  );
}
