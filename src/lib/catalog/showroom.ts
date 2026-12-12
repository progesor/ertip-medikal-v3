import "server-only";
import { cache } from "react";
import { headers } from "next/headers";
import catalog from "./showroom.json";

// A read-only preview of published photography from the 12 Dec backup.
// Do not replace the test database, users, submissions or documents.
export const showroomPreview = cache(async () =>
  (await headers()).get("host")?.split(":")[0] === "ertip.progesor.net"
);

export async function studioImages(slug: string, title: string) {
  if (!await showroomPreview() || !Object.hasOwn(catalog.products, slug)) return [];
  return catalog.products[slug as keyof typeof catalog.products].map(file =>
    ({ url: "/showroom/" + file, alt: title }));
}

export function categoryPhoto(slug: string, title: string) {
  const file = Object.hasOwn(catalog.categories, slug) && catalog.categories[slug as keyof typeof catalog.categories];
  return file ? { url: "/showroom/" + file, alt: title } : null;
}
