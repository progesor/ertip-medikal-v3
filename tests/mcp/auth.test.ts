import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { portalMcp } from "../../src/lib/mcp/portalConfig";
import { resolveAccessSettings } from "../../node_modules/@payloadcms/plugin-mcp/dist/endpoints/resolveAccessSettings.js";

const secret = "mcp-auth-regression-test-secret-only";
const token = "test-api-key-never-used-outside-tests";
const index = createHmac("sha256", secret).update(token).digest("hex");

function authenticate({
  authorization = `Bearer ${token}`,
  revoked = false,
  missingOwner = false,
  legacyFlag = null,
}: {
  authorization?: string;
  revoked?: boolean;
  missingOwner?: boolean;
  legacyFlag?: boolean | null;
} = {}) {
  return resolveAccessSettings({
    pluginOptions: portalMcp,
    useVerboseLogs: false,
    req: {
      headers: new Headers({ Authorization: authorization }),
      payload: {
        secret,
        find: async ({
          where,
        }: {
          where: { apiKeyIndex: { equals: string } };
        }) => ({
          docs:
            !revoked && where.apiKeyIndex.equals === index
              ? [
                  {
                    id: 2,
                    hasAPIKey: true,
                    enableAPIKey: legacyFlag,
                    user: missingOwner ? null : { id: 1, role: "admin" },
                    pages: { find: true, update: true, create: false },
                  },
                ]
              : [],
        }),
      },
    } as never,
  });
}

test("a current Payload key with no legacy enable flag can authenticate", async () => {
  const access = await authenticate();
  assert.equal(access.id, 2);
  assert.deepEqual(access.pages, { find: true, update: true, create: false });
  assert.equal((access.user as { collection: string }).collection, "users");
});

test("a regenerated key is valid even when the legacy flag is false", async () => {
  assert.equal((await authenticate({ legacyFlag: false })).id, 2);
});

test("legacy enabled keys remain valid", async () => {
  assert.equal((await authenticate({ legacyFlag: true })).id, 2);
});

for (const [name, options] of [
  ["missing bearer token", { authorization: "" }],
  ["incorrect token", { authorization: "Bearer invalid" }],
  ["revoked key", { revoked: true }],
  ["missing owner", { missingOwner: true }],
] as const) {
  test(`${name} remains unauthorized`, async () => {
    await assert.rejects(authenticate(options), { status: 401 });
  });
}
