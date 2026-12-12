"use client";

import { useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { useReportWebVitals } from "next/web-vitals";

// Opt-in measurements on the preview host. Values stay in this browser tab.
// Read the preceding navigation because INP and CLS settle when leaving the page.
const key = "ertip-preview-vitals";
const subscribe = () => () => {};
let previous: string | undefined;
const metrics = new Map<string, string>();
function readPrevious() {
  try {
    return previous ??= sessionStorage.getItem(key) ?? "";
  } catch { return ""; }
}
const report: Parameters<typeof useReportWebVitals>[0] = ({name,value}) => {
  if (!["TTFB","LCP","INP","CLS"].includes(name)) return;
  metrics.set(name, name + " " + (name === "CLS" ? value.toFixed(3) : Math.round(value) + " ms"));
  try {
    sessionStorage.setItem(key, [window.innerWidth + " px", ...metrics.values()].join(" · "));
  } catch { /* Storage is optional. */ }
};

function Measurements() {
  const last = useSyncExternalStore(subscribe, readPrevious, () => "");
  useReportWebVitals(report);
  return <aside className="border-t border-border p-4 text-center text-sm">
    <span lang="en">Web Vitals</span> · {last || "—"}
  </aside>;
}

export function PreviewVitals() {
  const params = useSearchParams();
  return params.get("measure") === "1" ? <Measurements /> : null;
}
