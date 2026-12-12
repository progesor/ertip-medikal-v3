import { serverEnv } from "@/lib/config/env";
import { cmsShareImage } from "@/lib/catalog/share-image";
import { payloadDefaultLocale } from "@/lib/i18n/config";

// Honor old sharing links, including after the CMS cover changes.
export async function GET() {
  const location = await cmsShareImage(payloadDefaultLocale);
  return new Response(null, {
    status: 307,
    headers: { Location: new URL(location, serverEnv.publicSiteUrl).href, "Cache-Control": "no-store" },
  });
}
