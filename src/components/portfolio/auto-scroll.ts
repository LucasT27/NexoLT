/** How fast a screenshot runs under the mouse, so a taller page takes longer. */
export const AUTO_SCROLL_PX_PER_S = 450;

/** Milliseconds to travel `distancePx` at the auto-scroll speed; 0 for nothing to travel. */
export function autoScrollDuration(distancePx: number): number {
  return (Math.max(0, distancePx) / AUTO_SCROLL_PX_PER_S) * 1000;
}

/** Linear scroll position `elapsedMs` into a run from `from` to `to`, never past either end. */
export function scrollPositionAt(elapsedMs: number, from: number, to: number, durationMs: number): number {
  if (durationMs <= 0) return to;
  const progress = Math.min(1, Math.max(0, elapsedMs / durationMs));
  return from + (to - from) * progress;
}
