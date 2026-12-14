import assert from "node:assert/strict";
import { test } from "node:test";
import type { ServerProps } from "payload";
import { workspaceAccess } from "../../src/access/workspace";
import { Pages } from "../../src/collections/Pages";
import { Products } from "../../src/collections/ProductsWithSkuEngine";

function actor(role: "admin" | "editor") {
  const user = { id: 9, role, collection: "users" } as ServerProps["user"];
  const access = { fields: {}, read: true, create: true } as const;
  return { user, permissions: { collections: { products: access, users: access, catalogs: access } } };
}
test("shortcuts check both the role and Payload permissions", () => {
  const editor = workspaceAccess(actor("editor"));
  assert.equal(editor.exportProducts, false);
  assert.equal(editor.backups, false);
  assert.equal(editor.studio, true);
  assert.equal(editor.canRead("inquiries"), false);
  const admin = workspaceAccess(actor("admin"));
  assert.equal(admin.exportProducts, true);
  assert.equal(admin.backups, true);
  const restricted = workspaceAccess({
    ...actor("admin"),
    visibleEntities: { collections: ["users"], globals: [] },
  });
  assert.equal(restricted.canCreate("products"), false);
  assert.equal(restricted.studio, false);
  assert.equal(restricted.review, false);
  assert.equal(workspaceAccess({}).canOpenGlobal("site-settings"), false);
});

test("every page module has its own thumbnail and group", () => {
  const tabs = Pages.fields.find((f) => f.type === "tabs");
  const layout = tabs?.tabs[0].fields.find((f) => "name" in f && f.name === "layout");
  assert.ok(layout?.type === "blocks");
  const urls = layout.blocks.map((b) => {
    assert.ok(b.admin?.group);
    const photo = b.admin?.images?.thumbnail;
    assert.ok(photo && typeof photo === "object");
    assert.match(photo.url, /^data:image\/svg\+xml,/);
    assert.notEqual(photo.alt, b.slug);
    return photo.url;
  });
  assert.equal(new Set(urls).size, layout.blocks.length);
});

test("product tabs keep SKU controls inside the variants section", () => {
  const tabs = Products.fields.find((f) => f.type === "tabs");
  assert.ok(tabs?.type === "tabs");
  const section = tabs.tabs.find((t) => t.fields.some((f) => "name" in f && f.name === "variants"));
  assert.ok(
    section?.fields.some((f) => f.type === "collapsible" && f.label === "Otomatik ürün kodu ayarları"),
  );
});
