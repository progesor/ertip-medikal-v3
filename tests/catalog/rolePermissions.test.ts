import assert from "node:assert/strict";
import { test } from "node:test";
import type { PayloadRequest, ServerProps } from "payload";
import { permission, permitted, requestPolicy } from "../../src/access/permissions";
import {
  allows,
  builtInEditor,
  normalizeGrants,
  policyFromRole,
  relationID,
  resources,
} from "../../src/access/rolePolicy";
import { workspaceAccess } from "../../src/access/workspace";
import { readFileSync } from "node:fs";

function actor(role: string, profile: unknown, accessRole: number | null = 5) {
  let reads = 0;
  const req = {
    user: { collection: "users", id: 1, role, accessRole },
    payload: {
      find: async (options: { where: unknown; collection: string; overrideAccess: boolean }) => {
        reads++;
        assert.equal(options.collection, "roles");
        assert.equal(options.overrideAccess, true);
        assert.deepEqual(
          options.where,
          role === "editor" ? { systemKey: { equals: "editor" } } : { id: { equals: 5 } },
        );
        return { docs: profile ? [profile] : [] };
      },
    },
  } as unknown as PayloadRequest;
  return { req, reads: () => reads };
}

test("role data only contains supported permissions and a write requires read", () => {
  const input = {
    pages: ["read", "create", "update", "update", "remove"],
    products: ["update"],
    users: ["read", "update"],
    roles: ["read"],
    "main-menu": ["read", "delete"],
    media: true,
  };
  assert.deepEqual(normalizeGrants(input), {
    pages: ["read", "create", "update"],
    "main-menu": ["read"],
  });
  for (const value of ["all", 1, null, ["read"], {}]) assert.deepEqual(normalizeGrants(value), {});
  for (const value of [true, null, 0, {}, -1, "1.3", "3x", Infinity])
    assert.equal(relationID(value), 0);
  assert.equal(relationID({ id: 7 }), 7);
});

test("protected account and technical areas cannot be delegated", () => {
  const names = resources.map((r) => r.key as string);
  for (const name of [
    "users",
    "roles",
    "quote-requests",
    "download-logs",
    "emailSettings",
    "imageOptimization",
    "payload-mcp-api-keys",
  ])
    assert.ok(!names.includes(name));
  const admin = actor("admin", null);
  assert.equal(admin.reads(), 0);
});

test("scoped editors see only granted pages and the matching parent in version history", async () => {
  const { req, reads } = actor("custom", {
    grants: { pages: ["read", "update", "delete", "create"] },
    pageScope: "selected",
    allowedPages: [{ id: 4 }, 6],
  });
  const result = await Promise.all([
    permission("pages", "read")({ req }),
    permission("pages", "update")({ req }),
    permission("pages", "delete")({ req }),
    permission("pages", "create")({ req }),
    permission("pages", "read", true)({ req }),
  ]);
  assert.deepEqual(result, [
    { id: { in: [4, 6] } },
    { id: { in: [4, 6] } },
    { id: { in: [4, 6] } },
    false,
    { parent: { in: [4, 6] } },
  ]);
  assert.equal(reads(), 1);
  assert.equal(await permitted(req, "products"), false);
});
test("a missing role, empty scope or unknown user never inherits editor access", async () => {
  for (const profile of [
    undefined,
    { grants: { pages: ["read"] }, pageScope: "selected", allowedPages: [] },
    { grants: { pages: ["read"] }, pageScope: "other" },
  ]) {
    const scoped = actor("custom", profile);
    assert.equal(await permission("pages", "read")({ req: scoped.req }), false);
  }
  for (const r of [
    actor("custom", { grants: builtInEditor }, null),
    actor("unrecognized", { grants: builtInEditor }),
  ]) {
    assert.equal(await permitted(r.req, "products"), false);
    assert.equal(r.reads(), 0);
  }
  const admin = actor("admin", null);
  assert.equal(await permitted(admin.req, "products", "delete"), true);
  assert.equal(admin.reads(), 0);
});
test("editor seed matches the original rights and policy is reloaded per request", async () => {
  const migration = readFileSync("src/migrations/20261214_203213_role_permissions.ts", "utf8");
  const json = migration.match(/'({"products"[\s\S]*?})'::jsonb/)?.[1];
  assert.ok(json);
  assert.deepEqual(JSON.parse(json), builtInEditor);
  const editor = actor("editor", { grants: builtInEditor, pageScope: "all" });
  assert.equal(await permitted(editor.req, "pages", "create"), true);
  assert.equal(await permitted(editor.req, "products", "delete"), false);
  assert.equal(await permitted(editor.req, "themeSettings", "update"), false);
  assert.equal(await permitted(editor.req, "inquiries"), false);
  const changed = actor("editor", { grants: { media: ["read"] }, pageScope: "all" });
  assert.equal(await permitted(changed.req, "products"), false);
  assert.equal(await permitted(changed.req, "media", "update"), false);
  assert.equal(await permitted(changed.req, "media"), true);
  assert.equal(changed.reads(), 1);
});

test("review and studio links require the same dependencies as their endpoints", async () => {
  const profile = {
    grants: { products: ["read"], catalogs: ["read"], studio: ["read"] },
    pageScope: "all",
  };
  const custom = actor("custom", profile);
  const policy = await requestPolicy(custom.req);
  const access = { read: true, fields: {} } as const;
  const session = {
    user: custom.req.user as ServerProps["user"],
    permissions: { collections: { products: access, catalogs: access } },
  };
  assert.equal(workspaceAccess(session, policy).studio, false);
  assert.equal(workspaceAccess(session, policy).review, false);
  assert.equal(await permitted(custom.req, "studio"), false);
  assert.equal(allows(policyFromRole({ grants: builtInEditor, pageScope: "all" }), "studio"), true);
});
test("scoped page permissions also expose the filtered dashboard shortcut", () => {
  const permissions = {
    collections: {
      pages: {
        fields: {},
        read: { permission: true, where: { id: { in: [1] } } },
      },
    },
  } as unknown as ServerProps["permissions"];
  const access = workspaceAccess({ permissions });
  assert.equal(access.canRead("pages"), true);
  assert.equal(access.canCreate("pages"), false);
  assert.equal(access.canRead("news"), false);
});
