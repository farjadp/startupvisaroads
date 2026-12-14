// ============================================================================
// lib/silk-road/journey-road.ts
// The arithmetic behind the home's scroll-driven road (SrJourney): which stop
// the marker has reached for a scroll progress, where each stop sits on the
// road, and where to scroll to bring a stop forward. Pure, so it is tested.
// ============================================================================

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

/**
 * Stop i is reached when progress passes its threshold: on the desktop stage
 * its place on the road (stopThresholds), on the mobile road the stop's top
 * as a share of the list's height. -1 before the first.
 */
export function reachedIndex(progress: number, thresholds: readonly number[]): number {
  const p = clamp01(progress);
  let last = -1;
  thresholds.forEach((t, i) => {
    if (p >= t) last = i;
  });
  return last;
}

/** Where stop i sits along the road, as a share of its length: evenly spaced, inset from both ends. */
export function stopAt(i: number, count: number, inset = 0.08): number {
  if (count <= 1) return 0.5;
  return inset + (i / (count - 1)) * (1 - 2 * inset);
}

/** Desktop thresholds: each stop's place on the road, the first one lit from the start. */
export function stopThresholds(count: number): number[] {
  return Array.from({ length: count }, (_, i) => (i === 0 ? 0 : stopAt(i, count)));
}

/** The window scroll that brings the marker onto stop i (a pixel past it, so it counts as reached). */
export function scrollTargetFor(i: number, count: number, stageTop: number, scrollable: number): number {
  if (count <= 0) return Math.round(stageTop);
  const t = i === 0 ? 0 : stopAt(i, count);
  return Math.round(stageTop + t * Math.max(0, scrollable)) + (i === 0 ? 0 : 1);
}
