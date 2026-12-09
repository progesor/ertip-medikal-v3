import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { prepareSqlForServer } from "../../src/lib/backup/sqlCompatibility.mjs";

const header =
  "--\n-- PostgreSQL database dump\n--\n\n\\restrict abc123\n\n-- Dumped from database version 16.16\n-- Dumped by pg_dump version 17.12\n\nSET statement_timeout = 0;\nSET lock_timeout = 0;\nSET idle_in_transaction_session_timeout = 0;\nSET transaction_timeout = 0;\nSET client_encoding = 'UTF8';\n";
const data =
  "COPY public.notes (body) FROM stdin;\nTürkçe ürün\nSET transaction_timeout = 0;\n\\.\n";

async function fixture(t, sql) {
  const dir = await mkdtemp(path.join(os.tmpdir(), "ertip-sql-compat-"));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, "database.sql");
  await writeFile(file, sql);
  return file;
}

for (const eol of ["\n", "\r\n"]) {
  test(`PostgreSQL 16 adapts only the dump prologue (${JSON.stringify(eol)})`, async (t) => {
    const sql = (header + data).replaceAll("\n", eol);
    const file = await fixture(t, sql);
    assert.equal(await prepareSqlForServer(file, 160016), true);
    const expected = sql.replace(
      "SET transaction_timeout = 0;",
      "--T transaction_timeout = 0;",
    );
    assert.deepEqual(await readFile(file), Buffer.from(expected));
    assert.equal(await prepareSqlForServer(file, 160016), false);
  });
}

test("PostgreSQL 17+ retains its supported timeout setting", async (t) => {
  const file = await fixture(t, header + data);
  assert.equal(await prepareSqlForServer(file, 170012), false);
  assert.equal(await readFile(file, "utf8"), header + data);
});

test("SQL data, nonzero timeouts, and unknown prologues are never rewritten", async (t) => {
  for (const sql of [
    data,
    header.replace(
      "SET transaction_timeout = 0;",
      "SET transaction_timeout = 100;",
    ) + data,
    "SELECT 1;\n" + header + data,
  ]) {
    const file = await fixture(t, sql);
    assert.equal(await prepareSqlForServer(file, 160016), false);
    assert.equal(await readFile(file, "utf8"), sql);
  }
});

test("an invalid server version fails without touching SQL", async (t) => {
  const file = await fixture(t, header + data);
  await assert.rejects(prepareSqlForServer(file, NaN), /sürümü/);
  assert.equal(await readFile(file, "utf8"), header + data);
});
