// ============================================================================
// lib/silk-road/keys.ts
// Arrow-key movement for the v2 home's tablist (the four-tab folder) and the
// destinations atlas. The page is right-to-left, so ArrowLeft moves forward
// in reading order and ArrowRight moves back. Up/Down work too, because the
// atlas becomes a vertical list on phones. Home and End jump to the ends.
// ============================================================================

export type Dir = 'rtl' | 'ltr';

/** The index focus should move to, or null when the key is not a movement key. */
export function nextIndex(current: number, key: string, count: number, dir: Dir = 'rtl'): number | null {
  if (count <= 0) return null;
  const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const back = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
  switch (key) {
    case forward:
    case 'ArrowDown':
      return (current + 1) % count;
    case back:
    case 'ArrowUp':
      return (current - 1 + count) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
    default:
      return null;
  }
}
