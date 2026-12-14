import assert from "node:assert/strict";
import { test } from "node:test";
import type { Field, ServerProps } from "payload";
import { HeroBlock } from "../../src/blocks/HeroBlock";
import { ContactFormBlock } from "../../src/blocks/ContactFormBlock";
import { organizeBlockFields } from "../../src/lib/admin/editorLayout";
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

function dataPaths(fields: Field[], prefix = ""): string[] {
  return fields
    .flatMap((field): string[] => {
      if (field.type === "tabs")
        return field.tabs.flatMap((tab) => {
          assert.ok(!("name" in tab), "Editor tabs must not add a key to localized content");
          return dataPaths(tab.fields, prefix);
        });
      const path = "name" in field && field.name ? prefix + field.name : prefix;
      if ("fields" in field) return dataPaths(field.fields, path === prefix ? prefix : path + ".");
      return [path + ":" + field.type];
    })
    .sort();
}

test("module sections preserve field paths, nested arrays and groups", () => {
  for (const [block, labels] of [
    [HeroBlock, ["İçerik", "Medya", "Bağlantılar", "Görünüm"]],
    [ContactFormBlock, ["İçerik", "Konular", "Hızlı iletişim"]],
  ] as const) {
    const paths = dataPaths(block.fields);
    const organized = organizeBlockFields(block.fields);
    assert.deepEqual(dataPaths(organized), paths);
    assert.deepEqual(dataPaths(block.fields), paths);
    const first = organized[0];
    assert.ok(first.type === "tabs");
    assert.deepEqual(
      first.tabs.map((t) => t.label),
      labels,
    );
  }
});

test("small modules stay compact and keep custom select components", () => {
  const fields: Field[] = [
    { name: "title", type: "text", required: true },
    {
      name: "alignment",
      type: "select",
      options: ["left", "right"],
      admin: { components: { Field: "/custom/Alignment" } },
    },
    { name: "imagePosition", type: "select", options: ["left", "right"], defaultValue: "left" },
  ];
  const [title, custom, styled] = organizeBlockFields(fields);
  assert.equal(title, fields[0]);
  assert.equal(custom, fields[1]);
  assert.ok(styled.type === "select");
  assert.equal(styled.defaultValue, "left");
  assert.equal(styled.admin?.components?.Field, "/components/admin/VisualSelector#VisualSelector");
});
