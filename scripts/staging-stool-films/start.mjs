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
      "scripts/staging-stool-films/import.mjs",
    ],
    { stdio: "inherit", timeout: 260000 },
  );
  if (child.status !== 0)
    console.error("Stool media import skipped. Starting the storefront.");
}
