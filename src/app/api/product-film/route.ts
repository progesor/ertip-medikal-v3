import { REST_GET } from "@payloadcms/next/routes";
import config from "@/payload.config";
import { isFilmFilename } from "@/lib/catalog/film-playback";

const getMedia = REST_GET(config);

// The CDN caches .mp4 paths as whole files. Keep Range requests on an
// uncached path while letting Payload handle access, 206 and 416 responses.
export async function GET(request: Request) {
  const name = new URL(request.url).searchParams.get("file");
  if (!isFilmFilename(name)) return new Response(null, { status: 404 });

  const response = await getMedia(request, {
    params: Promise.resolve({ slug: ["media", "file", name] }),
  });
  response.headers.set("Cache-Control", "private, no-store, no-transform");
  return response;
}
