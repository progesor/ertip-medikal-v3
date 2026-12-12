// Let vertical scrolling, pinch-zoom and small tap movements pass through.
export function gallerySwipe(dx: number, dy: number) {
  if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.5) return 0;
  return dx < 0 ? 1 : -1;
}
