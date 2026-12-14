import { serverEnv } from "@/lib/config/env";
import { crawlerRules } from "@/lib/seo/metadata";

export const dynamic = "force-dynamic";

export default function robots() {
  return crawlerRules(serverEnv.publicSiteUrl);
}
