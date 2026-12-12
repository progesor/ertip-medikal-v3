// The browser handles screen density. Account for CSS zoom as well because
// a crop shows only a fraction of the source image inside the same slot.
type Slot = "main" | "thumbnail" | "fullscreen" | "strip";

export function gallerySizes(slot: Slot, right: boolean, zoom = 1) {
  const scale = Math.max(1, Math.min(5, zoom || 1));
  const n = (value: number) => Math.round(value * scale * 100) / 100;
  const fluid = (vw: number, padding: number) => `calc(${n(vw)}vw - ${n(padding)}px)`;
  const fixed = (px: number) => `${n(px)}px`;
  if (slot === "strip") return fixed(64);
  if (slot === "fullscreen") return scale > 1
    ? `min(${n(100)}vw, ${n(100)}vh)` : "100vw";
  if (slot === "thumbnail" && !right) return `(max-width: 639px) ${fixed(80)}, ${fixed(96)}`;

  // max-w-7xl, 32px page padding and a 56px column gap on desktop.
  // A side strip splits the available width 4:1 after a 12px gap.
  const small = slot === "thumbnail" ? fluid(25, 14) : fluid(100, 32);
  const share = !right ? 1 : slot === "thumbnail" ? 0.2 : 0.8;
  const gap = right ? 12 : 0;
  return [
    `(max-width: 639px) ${small}`,
    `(max-width: 1023px) ${fluid(100 * share, (32 + gap) * share)}`,
    `(max-width: 1279px) ${fluid(50 * share, (44 + gap) * share)}`,
    fixed((596 - gap) * share),
  ].join(", ");
}

export function stageSizes(count: number, compact: boolean) {
  const small = compact ? "32vw" : "calc(100vw - 32px)";
  const large = count === 1 ? "672px" : count === 2 || count === 4
    ? "(max-width: 1279px) 50vw, 610px"
    : "(max-width: 1279px) 33vw, 398px";
  return `(max-width: 767px) ${small}, ${large}`;
}
