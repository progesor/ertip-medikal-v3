import type { Access, CollectionConfig, GlobalConfig, Payload, PayloadRequest, Where } from "payload";
import {
  allows,
  policyFromRole,
  relationID,
  type Action,
  type Policy,
  type Resource,
} from "./rolePolicy";
import { isAdmin } from "./roles";
import { getAnonymousMediaReadAccess } from "@/lib/security/protectedMedia";

type Context = { payload: Payload; user?: PayloadRequest["user"] };
const requests = new WeakMap<Context, { key: string; policy: Promise<Policy> }>();
async function loadPolicy({ payload, user }: Context): Promise<Policy> {
  if (user?.collection !== "users") return { grants: {} };
  const custom = user.role === "custom" && relationID(user.accessRole);
  if (!custom && user.role !== "editor") return { grants: {} };
  // Resolve the current profile from the database, never from a browser-supplied permission list.
  const result = await payload.find({
    collection: "roles",
    overrideAccess: true,
    depth: 0,
    limit: 1,
    pagination: false,
    where: custom ? { id: { equals: custom } } : { systemKey: { equals: "editor" } },
    select: { grants: true, pageScope: true, allowedPages: true },
  });
  return policyFromRole(result.docs[0]);
}
export function requestPolicy(context: Context): Promise<Policy> {
  const user = context.user?.collection === "users" ? context.user : null;
  const key = [user?.collection, user?.id, user?.role, relationID(user?.accessRole)].join("/");
  const cached = requests.get(context);
  if (cached?.key === key) return cached.policy;
  const policy = loadPolicy(context);
  requests.set(context, { key, policy });
  return policy;
}
export async function permitted(req: Context, resource: Resource, action: Action = "read") {
  if (req.user?.collection !== "users") return false;
  if (isAdmin(req.user)) return true;
  return allows(await requestPolicy(req), resource, action);
}
export function permission(resource: Resource, action: Action, versions = false): Access {
  return async ({ req, id }) => {
    if (!req.user && resource === "media" && action === "read")
      return getAnonymousMediaReadAccess(req.payload, id);
    if (!(await permitted(req, resource, action))) {
      // Public storefront media URLs must keep working while a restricted editor is logged in.
      if (resource === "media" && action === "read" && req.pathname?.startsWith("/api/media/file/"))
        return getAnonymousMediaReadAccess(req.payload, id);
      return false;
    }
    if (resource !== "pages" || isAdmin(req.user)) return true;
    const { pageIDs } = await requestPolicy(req);
    if (!pageIDs) return true;
    const scope: Where = versions ? { parent: { in: pageIDs } } : { id: { in: pageIDs } };
    return scope;
  };
}
export function withRoleAccess(collection: CollectionConfig, resource: Resource): CollectionConfig {
  if (collection.slug !== resource) throw Error("Mismatched collection permission key");
  return {
    ...collection,
    access: {
      ...collection.access,
      read: permission(resource, "read"),
      create: permission(resource, "create"),
      update: permission(resource, "update"),
      delete: permission(resource, "delete"),
      ...(collection.versions ? { readVersions: permission(resource, "read", true) } : {}),
    },
  };
}
export function withRoleSettings(global: GlobalConfig, resource: Resource): GlobalConfig {
  if (global.slug !== resource) throw Error("Mismatched global permission key");
  return {
    ...global,
    access: {
      ...global.access,
      read: ({ req }) => permitted(req, resource),
      update: ({ req }) => permitted(req, resource, "update"),
    },
  };
}
