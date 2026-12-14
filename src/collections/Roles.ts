import { APIError, type CollectionConfig } from "payload";
import { adminsOnly } from "@/access/roles";
import { normalizeGrants } from "@/access/rolePolicy";

export const Roles: CollectionConfig = {
  slug: "roles",
  disableDuplicate: true,
  labels: { singular: "Rol", plural: "Roller ve izinler" },
  admin: {
    hideAPIURL: true,
    group: "Sistem",
    useAsTitle: "name",
    defaultColumns: ["name", "description", "pageScope", "updatedAt"],
    listSearchableFields: ["name", "description"],
    description:
      "Bir rol oluşturup izinlerini belirleyin. Ardından Kullanıcılar bölümünden kişilere atayın.",
    components: { beforeListTable: ["/components/admin/RoleGuide#RoleGuide"] },
  },
  access: {
    read: adminsOnly,
    create: adminsOnly,
    update: adminsOnly,
    delete: ({ req }) => (adminsOnly({ req }) ? { systemKey: { exists: false } } : false),
  },
  hooks: {
    beforeValidate: [
      ({ data, originalDoc, operation }) => {
        if (!data) return data;
        // The default editor is a seeded record. Its identity is never client-controlled.
        data.systemKey = operation === "update" ? (originalDoc?.systemKey ?? null) : null;
        if (typeof data.name === "string") data.name = data.name.trim();
        if (data.systemKey === "editor") data.name = "İçerik Editörü";
        if (
          data.systemKey !== "editor" &&
          ["yönetici", "içerik editörü", "admin", "editor"].includes(
            typeof data.name === "string" ? data.name.toLocaleLowerCase("tr-TR") : "",
          )
        )
          throw new APIError("Bu ad bir sistem rolüne ait. Farklı bir ad seçin.", 400);
        if (data.grants !== undefined) data.grants = normalizeGrants(data.grants);
        const scope = data.pageScope ?? originalDoc?.pageScope;
        if (scope === "selected") {
          const ids = data.allowedPages === undefined ? originalDoc?.allowedPages : data.allowedPages;
          if (!Array.isArray(ids) || !ids.length)
            throw new APIError("En az bir sayfa seçin veya tüm sayfaları kullanın.", 400);
          const grants = normalizeGrants(data.grants ?? originalDoc?.grants);
          if (grants.pages) grants.pages = grants.pages.filter((a) => a !== "create");
          data.grants = grants;
        } else data.allowedPages = [];
        return data;
      },
    ],
    beforeDelete: [
      async ({ req, id }) => {
        const profile = await req.payload.findByID({
          collection: "roles",
          id,
          depth: 0,
          overrideAccess: true,
          req,
        });
        if (profile.systemKey) throw new APIError("Sistem rolü silinemez.", 400);
        const assigned = await req.payload.count({
          collection: "users",
          where: { accessRole: { equals: id } },
          overrideAccess: true,
          req,
        });
        if (assigned.totalDocs)
          throw new APIError(
            "Bu rol kullanılıyor. Önce bağlı kullanıcılara başka bir rol atayın.",
            400,
          );
      },
    ],
  },
  fields: [
    {
      name: "systemKey",
      type: "text",
      unique: true,
      admin: { hidden: true },
      access: { create: () => false, update: () => false },
    },
    {
      name: "name",
      label: "Rol adı",
      type: "text",
      required: true,
      unique: true,
      maxLength: 90,
      // An admin condition would also make this required column nullable in Postgres.
      admin: {
        placeholder: "Örn. Ürün sorumlusu",
        components: { Field: "/components/admin/RoleMatrix#RoleNameField" },
      },
    },
    {
      name: "description",
      type: "text",
      label: "Kısa açıklama",
      maxLength: 250,
      admin: { placeholder: "Bu rol hangi ekip için kullanılacak?" },
    },
    {
      name: "grants",
      type: "json",
      label: "İzinler",
      required: true,
      defaultValue: {},
      admin: { components: { Field: "/components/admin/RoleMatrix#RoleMatrix" } },
    },
    {
      name: "pageScope",
      label: "Sayfa erişimi",
      type: "radio",
      defaultValue: "all",
      required: true,
      options: [
        { label: "Tüm sayfalar", value: "all" },
        { label: "Yalnızca seçtiğim sayfalar", value: "selected" },
      ],
      admin: {
        layout: "vertical",
        position: "sidebar",
        description:
          "Bu sınır yalnızca Sayfalar bölümünde geçerlidir. Seçili sayfalarla sınırlı roller yeni sayfa ekleyemez.",
      },
    },
    {
      name: "allowedPages",
      type: "relationship",
      relationTo: "pages",
      hasMany: true,
      label: "Erişilebilen sayfalar",
      maxDepth: 0,
      admin: {
        position: "sidebar",
        allowCreate: false,
        allowEdit: false,
        condition: (data) => data?.pageScope === "selected",
        description:
          "Seçtiğiniz sayfaların tüm dillerini kapsar. Sayfalar satırından görme izni de verin.",
      },
    },
  ],
};
