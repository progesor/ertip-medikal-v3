import { spawnSync } from "node:child_process";

// One-off staging import. No HTTP endpoint, no client-supplied host.
const site = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  process.env.NEXT_PUBLIC_SERVER_URL?.trim()
)?.replace(/\/$/, "");
if (site === "https://ertip.progesor.net") {
  const run = spawnSync(
    process.execPath,
    [
      "node_modules/payload/bin.js",
      "run",
      "scripts/long-hair-preview/import.mjs",
    ],
    { stdio: "inherit", timeout: 120000 },
  );
  if (run.status !== 0)
    console.error(
      "Hybrid punch preview was skipped. The storefront will still start.",
    );
}
