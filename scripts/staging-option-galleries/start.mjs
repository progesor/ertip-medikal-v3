import { spawn } from "node:child_process";

// Start the storefront immediately after schema migration. The standalone
// staging worker publishes each product only after verifying its entire gallery.
const site = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
  process.env.NEXT_PUBLIC_SERVER_URL?.trim()
)?.replace(/\/$/, "");
if (site === "https://ertip.progesor.net") {
  const run = spawn(process.execPath, [
    "node_modules/payload/bin.js", "run", "scripts/staging-option-galleries/import.mjs",
  ], { stdio: ["ignore", "inherit", "inherit"], detached: true, windowsHide: true });
  run.on("error", (error) => console.error("Gallery worker could not start", error.message));
  run.unref();
}
