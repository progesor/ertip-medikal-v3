import type { ServerProps } from "payload";
import { isAdmin, isContentManager } from "./roles";
import { allows, type Policy, builtInEditor } from "./rolePolicy";
import { requestPolicy } from "./permissions";

// A scoped permission is returned as { permission, where } instead of a boolean.
// The count and find calls on the dashboard must also run with overrideAccess: false.
function granted(entry: unknown) {
  return (
    entry === true ||
    Boolean(entry && typeof entry === "object" && "permission" in entry && entry.permission === true)
  );
}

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
    visible("collections", key) && granted(permissions?.collections?.[key]?.read);
  const canCreate = (key: string) => canRead(key) && granted(permissions?.collections?.[key]?.create);
  const canOpenGlobal = (key: string) =>
    visible("globals", key) && granted(permissions?.globals?.[key]?.read);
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
