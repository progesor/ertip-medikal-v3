"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@payloadcms/ui";
import { thumbnail, mediaId } from "./mediaPreview";

type Photos = Record<number, string | undefined>;

// List queries and edit forms contain IDs at depth zero. Resolve only the
// thumbnails visible in this view, in one authenticated request per batch.
export function useMediaThumbnails(values: unknown[]) {
  const { code } = useLocale();
  const [photos, setPhotos] = useState<Photos>({});
  const ids = [
    ...new Set(
      values
        .filter((v) => !thumbnail(v))
        .map(mediaId)
        .filter(Boolean),
    ),
  ].join(",");
  useEffect(() => {
    if (!ids) return;
    const controller = new AbortController();
    const all = ids.split(",");
    async function load() {
      const next: Photos = {};
      for (let n = 0; n < all.length; n += 80) {
        const group = all.slice(n, n + 80);
        const query = new URLSearchParams({
          "where[id][in]": group.join(","),
          depth: "0",
          locale: code,
          limit: String(group.length),
          "select[url]": "true",
          "select[mimeType]": "true",
          "select[sizes][thumbnail]": "true",
        });
        const response = await fetch("/api/media?" + query, { signal: controller.signal });
        if (!response.ok) return;
        const { docs } = await response.json();
        for (const doc of docs) next[doc.id] = thumbnail(doc);
      }
      if (!controller.signal.aborted) setPhotos(next);
    }
    void load().catch(() => {
      /* A missing or restricted file keeps its placeholder. */
    });
    return () => controller.abort();
  }, [code, ids]);
  return (v: unknown) => thumbnail(v) || photos[mediaId(v) || 0];
}
