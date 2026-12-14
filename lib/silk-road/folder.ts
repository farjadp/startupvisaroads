// ============================================================================
// lib/silk-road/folder.ts
// The v2 home folder's stacking rule (components/silk-road/home/SrFolder.tsx),
// as the Stitch home frame's script computes it: when sheet `front` is
// brought forward, every sheet's place in the stack (its data-pos, 0 = front)
// is its distance after `front`, wrapping round, so the others cycle.
// ============================================================================

/** The stack position (0 = front … count−1 = back) of sheet `index`. */
export function sheetPosition(index: number, front: number, count: number): number {
  if (count <= 0) return 0;
  return (((index - front) % count) + count) % count;
}
