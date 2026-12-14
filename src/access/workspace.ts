import type { ServerProps } from "payload";
import { isAdmin, isContentManager } from "./roles";
import { allows, type Policy, builtInEditor } from "./rolePolicy";
import { requestPolicy } from "./permissions";

// Visibility is a projection of Payload access. API and view guards remain authoritative.
export function workspaceAccess(
  { permissions, user, visibleEntities }: Pick<ServerProps, "permissions" | "user" | "visibleEntities">,
  policy: Policy = {
    grants: user?.collection === "users" && user.role === "editor" ? builtInEditor : {},
  },
) {
  const visible = (kind: "collections" | "globals", key: string) =>
    visibleEntities?.[kind].some((slug) => slug === key) ?? true;
  const canRead = (key: string) =>
    visible("collections", key) && permissions?.collections?.[key]?.read === true;
  const canCreate = (key: string) => canRead(key) && permissions?.collections?.[key]?.create === true;
  const canOpenGlobal = (key: string) =>
    visible("globals", key) && permissions?.globals?.[key]?.read === true;
  const manager = user?.collection === "users" && isContentManager(user);
  const admin = user?.collection === "users" && isAdmin(user);
  return {
    canRead,
    canCreate,
    canOpenGlobal,
    review: manager && canRead("products") && (admin || allows(policy, "review")),
    exportProducts: admin && canRead("products"),
    studio: manager && canRead("catalogs") && (admin || allows(policy, "studio")),
    backups: admin && canRead("users"),
  };
}

export async function currentWorkspace(props: ServerProps) {
  const policy = await requestPolicy({ payload: props.payload, user: props.user });
  return workspaceAccess(props, policy);
}
