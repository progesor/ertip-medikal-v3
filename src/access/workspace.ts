import type { ServerProps } from "payload";
import { isAdmin, isContentManager } from "./roles";

// Visibility is a projection of Payload access. API and view guards remain authoritative.
export function workspaceAccess({
  permissions,
  user,
  visibleEntities,
}: Pick<ServerProps, "permissions" | "user" | "visibleEntities">) {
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
    review: manager && canRead("products"),
    exportProducts: admin && canRead("products"),
    studio: manager && canRead("catalogs"),
    backups: admin && canRead("users"),
  };
}
