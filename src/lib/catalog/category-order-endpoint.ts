import type { Endpoint, PayloadRequest } from "payload";
import { z } from "zod";
import { permitted } from "@/access/permissions";
import { validExportOrigin } from "@/lib/product-export/origin";
import type { CategoryOrderState } from "@/types/categoryOrder";
import { categoryScope } from "./category-pages";
import { arrange, orderedIds, validReorder } from "./category-order";

const input = z
  .object({
    ids: z.array(z.number().int().positive()).max(10000),
    revision: z.string().min(1).max(64),
  })
  .strict();
function reply(body: CategoryOrderState | { message: string }, status = 200) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

async function categoryOrder(req: PayloadRequest) {
  const write = req.method === "POST";
  if (
    !(await permitted(req, "products", "update")) ||
    !(await permitted(req, "categories", "update")) ||
    !(await permitted(req, "products")) ||
    !(await permitted(req, "categories"))
  )
    return reply(
      { message: "Sıralama için ürün ve kategori düzenleme izni gerekiyor." },
      403,
    );
  if (
    write &&
    (req.headers.get("x-ertip-order") !== "1" ||
      !validExportOrigin(req, req.payload.config.serverURL))
  ) {
    return reply({ message: "Geçersiz istek." }, 403);
  }
  const id = Number(req.routeParams?.categoryID);
  if (!Number.isSafeInteger(id) || id <= 0)
    return reply({ message: "Geçersiz kategori." }, 400);
  const options = {
    depth: 0,
    pagination: false,
    overrideAccess: false,
    req,
  } as const;
  const { docs: categories } = await req.payload.find({
    ...options,
    collection: "categories",
    select: { parent: true, manualProductOrder: true, updatedAt: true },
  });
  const category = categories.find((item) => item.id === id);
  if (!category) return reply({ message: "Kategori bulunamadı." }, 404);
  const { docs } = await req.payload.find({
    ...options,
    collection: "products",
    draft: false,
    sort: "id",
    where: {
      category: { in: categoryScope(categories, category) },
      _status: { equals: "published" },
    },
    select: { title: true, sku: true, catalogImage: true, mainImage: true },
  });
  const current = orderedIds(
    docs.map((row) => row.id),
    category.manualProductOrder,
  );
  if (!write) {
    const rows = arrange(docs, current).map((row) => {
      const photo = row.catalogImage || row.mainImage;
      return {
        id: row.id,
        title: row.title || "Ürün " + row.id,
        sku: row.sku,
        photo: typeof photo === "number" ? photo : photo?.id,
      };
    });
    return reply({ rows, revision: category.updatedAt });
  }
  const body = input.safeParse(await req.json?.().catch(() => null));
  if (!body.success)
    return reply({ message: "Sıralama verisi geçersiz." }, 400);
  if (
    body.data.revision !== category.updatedAt ||
    !validReorder(body.data.ids, current)
  )
    return reply(
      {
        message:
          "Bu kategori değişti. Güncel listeyi yükleyip yeniden deneyin.",
      },
      409,
    );
  await req.payload.update({
    collection: "categories",
    id,
    depth: 0,
    overrideAccess: false,
    req,
    data: { manualProductOrder: body.data.ids, productSortMode: "manual" },
  });
  return reply({ message: "Kategori sırası kaydedildi." });
}
export const categoryOrderEndpoints: Endpoint[] = [
  {
    method: "get",
    path: "/category-order/:categoryID",
    handler: categoryOrder,
  },
  {
    method: "post",
    path: "/category-order/:categoryID",
    handler: categoryOrder,
  },
];
