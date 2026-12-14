import type { AdminViewServerProps } from "payload";
import { notFound } from "next/navigation";
import { permitted } from "@/access/permissions";
import { CatalogEditor } from "./CatalogEditor";

export async function CatalogStudio({ initPageResult }: AdminViewServerProps) {
  if (
    initPageResult.req.user?.collection !== "users" ||
    !(await permitted(initPageResult.req, "studio"))
  )
    notFound();
  return <CatalogEditor />;
}
