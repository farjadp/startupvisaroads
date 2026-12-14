// ============================================================================
// lib/silk-road/motion.ts
// The hero motion toggle's rule (components/silk-road/home/SrFlightPath):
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

/** One lap of the hero's gold dot along the flight path (Stitch: 9 s). */
export const FLIGHT_MS = 9000;

/**
 * Which station is lit while the dot is `t` (0–1) of the way along its lap,
 * as the Stitch script does it: the first third, the second, the last.
 */
export function flightStop(t: number): 0 | 1 | 2 {
  if (t < 0.34) return 0;
  if (t < 0.68) return 1;
  return 2;
}
