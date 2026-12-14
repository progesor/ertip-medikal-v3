/** This list is the shared allow-list for the role form and the server. */
export const actions = ["read", "create", "update", "delete"] as const;
export type Action = (typeof actions)[number];
export const actionLabel: Record<Action, string> = {
  read: "Gör",
  create: "Ekle",
  update: "Düzenle",
  delete: "Sil",
};
const settings = ["read", "update"] as const;
const read = ["read"] as const;
export const resources = [
  { key: "products", name: "Ürünler", group: "Ürün kataloğu", actions },
  { key: "categories", name: "Kategoriler", group: "Ürün kataloğu", actions },
  { key: "media", name: "Medya kütüphanesi", group: "Ürün kataloğu", actions },
  { key: "review", name: "Ürün içerik kontrolü", group: "Ürün kataloğu", actions: read },
  { key: "catalogs", name: "Katalog çalışmaları", group: "Katalog stüdyosu", actions },
  { key: "catalog-outputs", name: "Katalog dosyaları", group: "Katalog stüdyosu", actions: read },
  { key: "studio", name: "Katalog oluşturma", group: "Katalog stüdyosu", actions: read },
  { key: "pages", name: "Sayfalar", group: "Site içeriği", actions },
  { key: "news", name: "Haber ve duyurular", group: "Site içeriği", actions },
  { key: "news-categories", name: "Haber kategorileri", group: "Site içeriği", actions },
  { key: "main-menu", name: "Site menüsü", group: "Site içeriği", actions: settings },
  {
    key: "site-settings",
    name: "Genel ayarlar ve site metinleri",
    group: "Site ayarları",
    actions: settings,
  },
  { key: "themeSettings", name: "Görünüm", group: "Site ayarları", actions: settings },
  {
    key: "inquiries",
    name: "İletişim mesajları",
    group: "Müşteriler",
    actions: ["read", "update", "delete"],
  },
  { key: "subscribers", name: "Bülten aboneleri", group: "Müşteriler", actions },
] as const;
export type Resource = (typeof resources)[number]["key"];
export type Grants = Partial<Record<Resource, Action[]>>;
export type Policy = { grants: Grants; pageIDs?: number[] };
export const resourceGroups = [...new Set(resources.map((r) => r.group))];
export const builtInEditor: Grants = {
  products: ["read", "create", "update"],
  categories: ["read", "create", "update"],
  media: ["read", "create", "update"],
  review: ["read"],
  catalogs: ["read", "create", "update"],
  "catalog-outputs": ["read"],
  studio: ["read"],
  pages: ["read", "create", "update"],
  news: ["read", "create", "update"],
  "news-categories": ["read", "create", "update"],
  "main-menu": ["read", "update"],
  "site-settings": ["read", "update"],
  themeSettings: ["read"],
};
export const presets: { label: string; grants: Grants }[] = [
  { label: "İçerik editörü", grants: builtInEditor },
  {
    label: "Ürün sorumlusu",
    grants: {
      products: ["read", "create", "update"],
      categories: ["read"],
      media: ["read", "create"],
      review: ["read"],
    },
  },
  { label: "Sayfa editörü", grants: { pages: ["read", "update"], media: ["read"] } },
  {
    label: "Sadece görüntüleme",
    grants: {
      products: ["read"],
      categories: ["read"],
      pages: ["read"],
      media: ["read"],
      news: ["read"],
      "news-categories": ["read"],
    },
  },
  { label: "Tümünü temizle", grants: {} },
];
export function normalizeGrants(input: unknown): Grants {
  const grants: Grants = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return grants;
  for (const { key, actions: allowed } of resources) {
    const value = (input as Record<string, unknown>)[key];
    if (!Array.isArray(value) || !value.includes("read")) continue;
    grants[key] = allowed.filter((a) => value.includes(a));
  }
  return grants;
}
export function allows(policy: Policy, key: Resource, action: Action = "read"): boolean {
  const grants = policy.grants[key];
  if (!grants?.includes("read") || !grants.includes(action)) return false;
  if (key === "pages" && policy.pageIDs && (!policy.pageIDs.length || action === "create"))
    return false;
  if (key === "review") return allows(policy, "products");
  if (key === "studio")
    return (
      allows(policy, "catalogs", "create") &&
      allows(policy, "catalogs", "update") &&
      allows(policy, "catalog-outputs") &&
      allows(policy, "categories") &&
      allows(policy, "products") &&
      allows(policy, "media")
    );
  return true;
}
export function relationID(input: unknown) {
  const val = input && typeof input === "object" && "id" in input ? input.id : input;
  const id =
    typeof val === "number"
      ? val
      : typeof val === "string" && /^[1-9][0-9]*$/.test(val)
        ? Number(val)
        : 0;
  return Number.isSafeInteger(id) && id > 0 ? id : 0;
}
export function policyFromRole(
  role: { grants?: unknown; pageScope?: unknown; allowedPages?: unknown } | null | undefined,
): Policy {
  if (!role) return { grants: {} };
  const grants = normalizeGrants(role.grants);
  if (role.pageScope === "all") return { grants };
  const pageIDs =
    Array.isArray(role.allowedPages) && role.pageScope === "selected"
      ? role.allowedPages.map(relationID).filter(Boolean)
      : [];
  return { grants, pageIDs };
}
