import { APIError, type CollectionConfig } from "payload";
import { relationID } from "@/access/rolePolicy";
import { adminOrSelf, adminsOnly, authenticated, isAdmin } from "@/access/roles";

const allowAnonymousFirstUser =
  process.env.NODE_ENV !== "production" || process.env.ALLOW_PUBLIC_ADMIN_BOOTSTRAP === "true";

export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Kullanıcı", plural: "Kullanıcılar" },
  admin: {
    components: {
      beforeListTable: ["/components/admin/CollectionViewControls#CollectionViewControls"],
      views: {
        backups: {
          path: "/yedekler",
          exact: true,
          Component: "/components/admin/BackupCenter#BackupCenter",
          meta: { title: "Yedekleme ve taşıma" },
        },
      },
    },
    hideAPIURL: true,
    hidden: ({ user }) => !isAdmin(user),
    useAsTitle: "email",
    group: "Sistem",
    defaultColumns: ["email", "firstName", "lastName", "role", "accessRole"],
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: {
      secure: process.env.NODE_ENV === "production",
      sameSite: "Lax",
    },
  },
  access: {
    admin: authenticated,
    create: async ({ req }) => {
      if (isAdmin(req.user)) return true;
      if (!allowAnonymousFirstUser) return false;

      const existingUsers = await req.payload.find({
        collection: "users",
        limit: 0,
        overrideAccess: true,
      });

      return existingUsers.totalDocs === 0;
    },
    read: adminOrSelf,
    update: adminOrSelf,
    delete: adminsOnly,
    unlock: adminsOnly,
  },
  hooks: {
    beforeDelete: [
      ({ req, id }) => {
        if (req.user?.collection === "users" && String(req.user.id) === String(id))
          throw new APIError("Kendi yönetici hesabınızı silemezsiniz.", 400);
      },
    ],
    beforeChange: [
      async ({ req, data, originalDoc, operation }) => {
        // Own-account edits can never change role membership, including bulk updates.
        if (operation === "update" && req.user && !isAdmin(req.user)) {
          return {
            ...data,
            role: originalDoc.role,
            accessRole: relationID(originalDoc.accessRole) || null,
          };
        }
        const role = data.role ?? originalDoc?.role;
        if (
          operation === "update" &&
          req.user?.collection === "users" &&
          String(req.user.id) === String(originalDoc?.id) &&
          originalDoc?.role === "admin" &&
          role !== "admin"
        )
          throw new APIError(
            "Kendi yönetici yetkinizi kaldıramazsınız. Bu değişikliği başka bir yönetici yapabilir.",
            400,
          );
        if (role !== "custom") return { ...data, accessRole: null };
        const id = relationID(
          data.accessRole === undefined ? originalDoc?.accessRole : data.accessRole,
        );
        if (!id) throw new APIError("Bu kullanıcı için bir rol seçin.", 400);
        const roleDoc = await req.payload.findByID({
          collection: "roles",
          id,
          req,
          overrideAccess: true,
          depth: 0,
          disableErrors: true,
        });
        if (!roleDoc || roleDoc.systemKey) throw new APIError("Geçerli bir özel rol seçin.", 400);
        return { ...data, accessRole: id };
      },
    ],
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== "create" || !data) return data;

        const existingUsers = await req.payload.find({
          collection: "users",
          limit: 0,
          overrideAccess: true,
        });

        if (existingUsers.totalDocs === 0) {
          return {
            ...data,
            role: "admin",
          };
        }

        return data;
      },
    ],
  },
  fields: [
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      saveToJWT: true,
      label: "Yetki düzeyi",
      admin: {
        isClearable: false,
        components: { Field: "/components/admin/UserRolePicker#UserRolePicker" },
      },
      access: {
        create: ({ req }) => isAdmin(req.user) || (!req.user && allowAnonymousFirstUser),
        update: adminsOnly,
      },
      options: [
        { label: "Yönetici", value: "admin" },
        { label: "İçerik Editörü", value: "editor" },
        { label: "Özel rol", value: "custom" },
      ],
    },
    {
      name: "accessRole",
      label: "Özel rol",
      type: "relationship",
      relationTo: "roles",
      maxDepth: 0,
      access: { create: adminsOnly, update: adminsOnly },
      filterOptions: { systemKey: { exists: false } },
      // Existence and type are checked in beforeChange. The default filter validator
      // would require users editing their own profile to read the role directory.
      validate: (value: unknown, { siblingData }: { siblingData: unknown }) =>
        (siblingData as { role?: string })?.role !== "custom" ||
        Boolean(relationID(value)) ||
        "Özel rol seçin.",
      admin: {
        condition: (data, _, { user }) => isAdmin(user) && data?.role === "custom",
        allowCreate: false,
        allowEdit: false,
        description: "Bu kullanıcının izinleri seçtiğiniz rolden gelir.",
      },
    },
    {
      type: "row",
      fields: [
        { name: "firstName", type: "text", label: "Ad" },
        { name: "lastName", type: "text", label: "Soyad" },
      ],
    },
    {
      name: "editOverview",
      type: "ui",
      admin: {
        components: {
          Field: "/components/admin/GenericEditOverview#GenericEditOverview",
        },
      },
    },
  ],
};
