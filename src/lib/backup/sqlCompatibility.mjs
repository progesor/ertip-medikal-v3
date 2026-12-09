import { open } from "node:fs/promises";

// pg_dump 17 emits this setting even when dumping PostgreSQL 16. Only adapt
// its generated prologue: a global replacement could corrupt COPY data.
const prologue =
  /^(?:(?:--[^\r\n]*|\\restrict [A-Za-z0-9]+)?\r?\n)*SET statement_timeout = 0;\r?\nSET lock_timeout = 0;\r?\nSET idle_in_transaction_session_timeout = 0;\r?\n(SET transaction_timeout = 0;)(?=\r?\nSET client_encoding = ')/;

export async function prepareSqlForServer(file, serverVersionNum) {
  if (!Number.isSafeInteger(serverVersionNum) || serverVersionNum < 90000)
    throw Error("PostgreSQL sürümü doğrulanamadı.");
  if (serverVersionNum >= 170000) return false;

  const handle = await open(file, "r+");
  try {
    const bytes = Buffer.alloc(16 * 1024);
    const { bytesRead } = await handle.read(bytes, 0, bytes.length, 0);
    // Latin-1 keeps string offsets equal to byte offsets, including comments.
    const match = prologue.exec(
      bytes.subarray(0, bytesRead).toString("latin1"),
    );
    if (!match) return false;
    const offset = match[0].lastIndexOf(match[1]);
    const { bytesWritten } = await handle.write(
      Buffer.from("--"),
      0,
      2,
      offset,
    );
    if (bytesWritten !== 2) throw Error("SQL uyumluluk ayarı yazılamadı.");
    return true;
  } finally {
    await handle.close();
  }
}
