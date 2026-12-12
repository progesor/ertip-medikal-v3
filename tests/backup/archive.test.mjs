import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp, mkdir, rm, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { pack, unpack } from "../../src/lib/backup/archive.mjs";

test("A SQL package is portable and rejects corruption or a different site's key before extraction", async (t) => {
  const root = await mkdtemp(path.join(os.tmpdir(), "ertip-archive-"));
  const secret = process.env.PAYLOAD_SECRET;
  t.after(async () => {
    if (secret === undefined) delete process.env.PAYLOAD_SECRET;
    else process.env.PAYLOAD_SECRET = secret;
    await rm(root, { recursive: true, force: true });
  });
  process.env.PAYLOAD_SECRET = randomBytes(32).toString("hex");
  const source = path.join(root, "source");
  const dest = path.join(root, "restored");
  await mkdir(source);
  await mkdir(dest);
  await writeFile(path.join(source, "manifest.json"), "{}");
  const sql = "SELECT 'ürün';\n";
  await writeFile(path.join(source, "database.sql"), sql);
  const archive = path.join(root, "package.ertip");
  await pack(source, "sql", archive);
  assert.equal(
    await unpack(archive, dest, path.join(root, "verified.gz")),
    "sql",
  );
  assert.equal(await readFile(path.join(dest, "database.sql"), "utf8"), sql);

  await rm(path.join(dest, "database.sql"));
  const altered = await readFile(archive);
  altered[30] ^= 1;
  const corrupt = path.join(root, "damaged.ertip");
  await writeFile(corrupt, altered);
  await assert.rejects(
    unpack(corrupt, dest, path.join(root, "damaged.gz")),
    /doğrulanamadı/,
  );
  process.env.PAYLOAD_SECRET = randomBytes(32).toString("hex");
  await assert.rejects(
    unpack(archive, dest, path.join(root, "wrong-key.gz")),
    /doğrulanamadı/,
  );
  await assert.rejects(readFile(path.join(dest, "database.sql")), {
    code: "ENOENT",
  });
});

for (const kind of ["media", "full"]) {
  test(`${kind} packages preserve nested media and Unicode filenames byte for byte`, async (t) => {
    const root = await mkdtemp(path.join(os.tmpdir(), "ertip-media-"));
    const secret = process.env.PAYLOAD_SECRET;
    t.after(async () => {
      if (secret === undefined) delete process.env.PAYLOAD_SECRET;
      else process.env.PAYLOAD_SECRET = secret;
      await rm(root, { recursive: true, force: true });
    });
    process.env.PAYLOAD_SECRET = randomBytes(32).toString("hex");
    const source = path.join(root, "source");
    const restored = path.join(root, "restored");
    const relative = path.join("media", "ürünler", "Döşeme Şeması.webp");
    await mkdir(path.dirname(path.join(source, relative)), { recursive: true });
    await mkdir(restored);
    const bytes = randomBytes(131073);
    await writeFile(path.join(source, relative), bytes);
    await writeFile(path.join(source, "manifest.json"), JSON.stringify({ kind }));
    const sql = "SELECT 'şema';\n";
    await writeFile(path.join(source, "database.sql"), sql);
    const archive = path.join(root, "catalog.ertip");
    await pack(source, kind, archive);
    assert.equal(await unpack(archive, restored, path.join(root, "verified.gz")), kind);
    assert.deepEqual(await readFile(path.join(restored, relative)), bytes);
    const database = path.join(restored, "database.sql");
    if (kind === "full") assert.equal(await readFile(database, "utf8"), sql);
    else await assert.rejects(readFile(database), { code: "ENOENT" });
  });
}
