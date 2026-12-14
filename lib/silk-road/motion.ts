// ============================================================================
// lib/silk-road/motion.ts
// The hero motion toggle's rule (components/silk-road/home/SrHeroMotionToggle):
// with no choice made the reader's prefers-reduced-motion decides; once they
// press the toggle, their choice wins.
// ============================================================================
export type MotionChoice = 'auto' | 'on' | 'off';

export function isMotionPaused(choice: MotionChoice, reducedMotion: boolean): boolean {
  if (choice === 'off') return true;
  if (choice === 'on') return false;
  return reducedMotion;
}

/** What one press of the toggle chooses, given whether motion is paused now. */
export function nextMotionChoice(paused: boolean): MotionChoice {
  return paused ? 'on' : 'off';
}
