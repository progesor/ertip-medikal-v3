const mediaPath = "/api/media/file/";

export function isFilmFilename(name: string | null): name is string {
  return !!name && /^[\p{L}\p{N}_][\p{L}\p{N}_. ()-]*\.(mp4|webm)$/iu.test(name);
}

// Only same-origin CMS uploads use the streaming endpoint. Leave signed URLs,
// external hosts and other media providers untouched.
export function filmPlaybackUrl(src: string, origin = typeof window === "undefined" ? "" : window.location.origin) {
  const path = origin && src.startsWith(origin + mediaPath) ? src.slice(origin.length) : src;
  if (!path.startsWith(mediaPath) || /[?#]/.test(path)) return src;
  try {
    const name = decodeURIComponent(path.slice(mediaPath.length));
    if (isFilmFilename(name)) return "/api/product-film?file=" + encodeURIComponent(name);
  } catch {
    return src;
  }
  return src;
}
