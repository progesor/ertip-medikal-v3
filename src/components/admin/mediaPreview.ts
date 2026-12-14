type MediaRecord = {
  url?: string | null;
  sizes?: { thumbnail?: { url?: string | null } };
  mimeType?: string | null;
};

export function thumbnail(value: unknown) {
  if (!value || typeof value !== "object") return;
  const { sizes, url, mimeType } = value as MediaRecord;
  if (mimeType && !mimeType.startsWith("image/")) return;
  return sizes?.thumbnail?.url || url || undefined;
}

export function mediaId(value: unknown): number | undefined {
  const id = value && typeof value === "object" && "id" in value ? value.id : value;
  return typeof id === "number" && id > 0 ? id : undefined;
}
