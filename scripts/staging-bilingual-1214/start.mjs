import { spawnSync } from "node:child_process";
const site = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  process.env.NEXT_PUBLIC_SERVER_URL?.trim()
)?.replace(/\/$/, "");
if (site === "https://ertip.progesor.net") {
  const child = spawnSync(
    process.execPath,
    [
      "node_modules/payload/bin.js",
      "run",
      "scripts/staging-bilingual-1214/import.mjs",
    ],
    { stdio: "inherit", timeout: 490000 },
  );
  if (child.status !== 0)
    console.error(
      "Catalog translations import skipped. Starting the storefront.",
    );
}
