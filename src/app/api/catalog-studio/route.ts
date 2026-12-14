import { getPayload, createLocalReq } from "payload";
import config from "@payload-config";
import { validExportOrigin } from "@/lib/product-export/origin";
import { serverEnv } from "@/lib/config/env";
import { isAdmin } from "@/access/roles";
import { permitted } from "@/access/permissions";
import { catalogSaveSchema } from "@/lib/catalog/schema";
import { catalogSnapshot } from "@/lib/catalog/source";
import { resolvePages } from "@/lib/catalog/pagePlan";
import type { CatalogSnapshot } from "@/types/catalog";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const headers = { "Cache-Control": "private, no-store" };
function reply(message: string, status: number) {
  return Response.json({ message }, { status, headers });
}
async function authorize(request: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: request.headers });
  return {
    payload,
    user: (await permitted({user,payload},"studio")) ? user : null,
  };
}
export async function GET(request: Request) {
  const { payload, user } = await authorize(request);
  if (!user) return reply("Bu alan içerik yöneticilerine açıktır.", 401);
  const params = new URL(request.url).searchParams;
  if (params.has("outputs")) {
    const result = await payload.find({
      collection: "catalog-outputs",
      where: { catalog: { equals: Number(params.get("outputs")) } },
      depth: 0,
      sort: "-createdAt",
      limit: 30,
      select: {
        title: true,
        status: true,
        error: true,
        url: true,
        filename: true,
        pages: true,
        createdAt: true,
      },
    });
    return Response.json(result.docs, { headers });
  }
  const [catalogs, categories, products] = await Promise.all([
    payload.find({
      collection: "catalogs",
      depth: 0,
      limit: 200,
      sort: "-updatedAt",
    }),
    payload.find({
      collection: "categories",
      depth: 0,
      locale: "tr",
      limit: 1000,
    }),
    payload.find({
      collection: "products",
      where: { _status: { equals: "published" } },
      depth: 1,
      limit: 2000,
      locale: "tr",
      select: { title: true, sku: true, category: true, mainImage: true },
      sort: "_order",
    }),
  ]);
  return Response.json(
    {
      canDeleteOutputs: isAdmin(user),
      catalogs: catalogs.docs,
      categories: categories.docs.map((c) => ({
        id: c.id,
        title: c.title,
        parent: c.parent,
      })),
      products: products.docs.map((p) => ({
        id: p.id,
        title: p.title,
        sku: p.sku,
        categories: p.category.map((c) => (typeof c === "number" ? c : c.id)),
        image: typeof p.mainImage === "object" ? p.mainImage.url : null,
      })),
    },
    { headers },
  );
}
export async function POST(request: Request) {
  const { payload, user } = await authorize(request);
  if (!user) return reply("Bu alan içerik yöneticilerine açıktır.", 401);
  if (request.headers.get("x-ertip-catalog") !== "1")
    return reply("Geçersiz istek.", 403);
  const body = await request.json().catch(() => null);
  if (!body) return reply("İstek okunamadı.", 400);
  try {
    if (body.action === "save") {
      const parsed = catalogSaveSchema.safeParse(body);
      if (!parsed.success)
        return reply("Çalışma adını ve tasarım ayarlarını kontrol edin.", 400);
      const { id, updatedAt, ...data } = parsed.data;
      if (id) {
        if (!updatedAt) return reply("Çalışmayı yeniden açın.", 409);
        const updated = await payload.update({
          collection: "catalogs",
          where: {
            and: [{ id: { equals: id } }, { updatedAt: { equals: updatedAt } }],
          },
          data,
          depth: 0,
          user,
          overrideAccess: false,
        });
        if (!updated.docs.length)
          return reply(
            "Çalışma başka bir pencerede değişti. Güncel kopyayı açın.",
            409,
          );
        return Response.json(updated.docs[0], { headers });
      }
      return Response.json(
        await payload.create({
          collection: "catalogs",
          data,
          depth: 0,
          user,
          overrideAccess: false,
        }),
        { headers },
      );
    }
    if (body.action === "preview") {
      const parsed = catalogSaveSchema.safeParse(body);
      if (!parsed.success)
        return reply("Tasarım ayarlarını kontrol edin.", 400);
      const snapshot = await catalogSnapshot(
        payload,
        parsed.data.title,
        parsed.data.config,
      );
      if (!snapshot.products.length)
        return reply("Yayımlanmış en az bir ürün seçin.", 400);
      if (
        !resolvePages(snapshot.products, snapshot.config).some(
          (page) => page.kind === "products" && page.productIds.length,
        )
      )
        return reply(
          "Sayfa planına en az bir ürün yerleştirin veya otomatik moda dönün.",
          400,
        );
      const { previewCatalog } = await import("@/lib/catalog/pdf");
      const rendered = await previewCatalog(snapshot);
      return Response.json(
        {
          html: rendered.html,
          sheets: rendered.sheets,
          pageCount: rendered.pages,
          warnings: snapshot.warnings,
          products: snapshot.products,
        },
        { headers },
      );
    }
    if (body.action === "generate" && Number.isSafeInteger(body.id)) {
      if (
        body.format !== undefined &&
        body.format !== "pdf" &&
        body.format !== "comparison-pdf" &&
        body.format !== "editable-svg"
      )
        return reply("Geçersiz aktarım biçimi.", 400);
      const doc = await payload.findByID({
        collection: "catalogs",
        id: body.id,
        depth: 0,
        user,
        overrideAccess: false,
      });
      const parsed = catalogSaveSchema.safeParse(doc);
      if (!parsed.success)
        return reply("Çalışmanın tasarımını yeniden kaydedin.", 400);
      const snapshot = await catalogSnapshot(
        payload,
        doc.title,
        parsed.data.config,
      );
      if (!snapshot.products.length)
        return reply("Yayımlanmış en az bir ürün seçin.", 400);
      if (body.format === "comparison-pdf" && snapshot.products.length < 9)
        return reply(
          "Karşılaştırma PDF’i için en az 9 yayımlanmış ürün seçin. Tüm ürünler seçeneğini kullanabilirsiniz.",
          400,
        );
      if (
        body.format !== "comparison-pdf" &&
        !resolvePages(snapshot.products, snapshot.config).some(
          (page) => page.kind === "products" && page.productIds.length,
        )
      )
        return reply(
          "Sayfa planına en az bir ürün yerleştirin veya otomatik moda dönün.",
          400,
        );
      return Response.json(
        await queueOutput(payload, user, doc.id, {
          ...snapshot,
          exportFormat: body.format || "pdf",
        }),
        {
          status: 202,
          headers,
        },
      );
    }
    return reply("İşlem bulunamadı.", 400);
  } catch (error) {
    payload.logger.error({ err: error }, "Catalog request failed");
    return reply(
      "İşlem tamamlanamadı. Çalışmayı ve ürün görsellerini kontrol edin.",
      500,
    );
  }
}
async function queueOutput(
  payload: Awaited<ReturnType<typeof getPayload>>,
  user: NonNullable<Awaited<ReturnType<typeof authorize>>["user"]>,
  catalogId: number,
  snapshot: CatalogSnapshot,
) {
  const transactionID = await payload.db.beginTransaction();
  if (!transactionID) throw Error("Transaction unavailable");
  const req = await createLocalReq({ user }, payload);
  req.transactionID = transactionID;
  try {
    const assets = [
      ...new Set(
        [
          snapshot.coverImage?.id,
          ...snapshot.products.map((p) => p.image?.id),
        ].filter((id): id is number => typeof id === "number"),
      ),
    ];
    const output = await payload.create({
      collection: "catalog-outputs",
      req,
      depth: 0,
      data: {
        title:
          snapshot.title +
          (snapshot.exportFormat === "comparison-pdf"
            ? " · Tasarım karşılaştırması"
            : ""),
        catalog: catalogId,
        status: "queued",
        snapshot: JSON.parse(JSON.stringify(snapshot)),
        assets,
      },
    });
    await payload.jobs.queue({
      task: "catalogPDF",
      input: { outputId: output.id },
      queue: "catalog",
      req,
    });
    await payload.db.commitTransaction(transactionID);
    return { id: output.id };
  } catch (error) {
    await payload.db.rollbackTransaction(transactionID);
    throw error;
  }
}

export async function DELETE(request: Request) {
  const { payload, user } = await authorize(request);
  if (!user || !isAdmin(user))
    return reply("Dosya silme yetkisi yöneticilere aittir.", user ? 403 : 401);
  if (
    request.headers.get("x-ertip-catalog") !== "1" ||
    !validExportOrigin(request, serverEnv.publicSiteUrl)
  )
    return reply("Geçersiz istek.", 403);
  const body = await request.json().catch(() => null);
  if (!Number.isSafeInteger(body?.id) || body.id <= 0 || body.confirm !== true)
    return reply("Silinecek dosyayı seçin ve silmeyi onaylayın.", 400);
  try {
    const output = await payload.findByID({
      collection: "catalog-outputs",
      id: body.id,
      depth: 0,
    });
    if (output.status === "queued" || output.status === "running")
      return reply("Hazırlanan dosya silinemez. Tamamlanmasını bekleyin.", 409);
    await payload.delete({
      collection: "catalog-outputs",
      id: body.id,
      user,
      overrideAccess: false,
    });
    return Response.json({ deleted: body.id }, { headers });
  } catch (error) {
    if (
      error instanceof Error &&
      "status" in error &&
      (error.status === 404 || error.status === 409)
    )
      return reply(
        error.status === 404 ? "Dosya bulunamadı." : error.message,
        error.status,
      );
    payload.logger.error({ err: error }, "Catalog archive deletion failed");
    return reply("Dosya silinemedi. Depolama alanını kontrol edin.", 500);
  }
}
