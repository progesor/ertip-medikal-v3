import type { Field } from "payload";

// No named tabs or groups here. All values keep their original Payload paths.
const visualFields = new Set([
  "imagePosition",
  "mediaPosition",
  "contentAlignment",
  "headingAlignment",
  "alignment",
  "background",
]);
const appearance = new Set([
  "layoutMode",
  "height",
  "cardStyle",
  "imageRatio",
  "verticalAlignment",
  "contentWidth",
  "theme",
  "showBreadcrumb",
  "animateValues",
  "showArrows",
  "enableLightbox",
  "galleryLayout",
  "aspectRatio",
  "controls",
  "showDescription",
  "section",
]);
const media = new Set([
  "backgroundImage",
  "mobileBackgroundImage",
  "externalUrl",
  "videoFile",
  "poster",
  "caption",
]);
const actions = new Set(["buttonText", "buttonLink", "buttons", "linksTitle", "links", "trustNote"]);

function fieldKey(f: Field): string {
  if ("name" in f && f.name) return f.name;
  return f.type === "row" && f.fields.length ? fieldKey(f.fields[0]) : "";
}
function tabName(key: string) {
  if (key === "quickContact") return "Hızlı iletişim";
  if (key === "departments") return "Konular";
  if (key === "points") return "Ürün noktaları";
  if (key === "filmProduct") return "Film";
  if (appearance.has(key)) return "Görünüm";
  if (media.has(key)) return "Medya";
  if (actions.has(key)) return "Bağlantılar";
  return "İçerik";
}

function styleField(field: Field): Field {
  if (field.type === "row" || field.type === "group")
    return { ...field, fields: field.fields.map(styleField) };
  if (
    field.type !== "select" ||
    field.hasMany ||
    field.admin?.components?.Field ||
    !visualFields.has(field.name) ||
    field.options.length > 5
  )
    return field;
  return {
    ...field,
    admin: {
      ...field.admin,
      components: {
        ...field.admin?.components,
        Field: "/components/admin/VisualSelector#VisualSelector",
      },
    },
  };
}

export function organizeBlockFields(fields: Field[]): Field[] {
  const styled = fields.map(styleField);
  if (fields.length < 5) return styled;
  const parts = new Map<string, Field[]>();
  for (const field of styled) {
    const tab = tabName(fieldKey(field));
    if (!parts.has(tab)) parts.set(tab, []);
    parts.get(tab)!.push(field);
  }
  if (parts.size < 2) return styled;
  const ordered = [
    "İçerik",
    "Medya",
    "Ürün noktaları",
    "Konular",
    "Hızlı iletişim",
    "Film",
    "Bağlantılar",
    "Görünüm",
  ];
  return [
    {
      type: "tabs",
      admin: { className: "studio-module-tabs" },
      tabs: ordered.flatMap((label) => {
        const contents = parts.get(label);
        return contents ? [{ label, fields: contents }] : [];
      }),
    },
  ];
}
