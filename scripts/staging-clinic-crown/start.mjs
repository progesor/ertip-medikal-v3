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
      "scripts/staging-clinic-crown/import.mjs",
    ],
    { stdio: "inherit", timeout: 150000 },
  );
  if (child.status !== 0)
    console.error(
      "Clinic scene and Crown update skipped. Starting the storefront.",
    );
}
