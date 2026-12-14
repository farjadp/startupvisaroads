// ============================================================================
// lib/silk-road/arc.ts
// The programme hero's arrival arc (spec 03 §5.2, from the Stitch frame's
// .fi-hero-arc): a dotted quadratic path in a 1440×108 box, stretched to the
// hero's width. The dots are HTML, placed by percentage, so they stay round
// at every width; this module gives their positions and the one-pass travel.
//
// The Stitch script loops forever (8 s, linear). The build flies ONCE and
// lands (WCAG 2.2.2: no motion over 5 s without a pause control).
// ============================================================================

export const ARC_BOX = { w: 1440, h: 108 } as const;
/** Desktop path: origin (unlabelled, by the no-country-of-departure rule) → destination. */
export const ARC = { from: { x: 1180, y: 84 }, ctrl: { x: 760, y: 14 }, to: { x: 240, y: 46 } } as const;
/** Phones (spec §7): origin and destination pulled in to 82% / 18% of the width. */
export const ARC_PHONE = { from: { x: 1181, y: 84 }, ctrl: { x: 720, y: 14 }, to: { x: 259, y: 46 } } as const;

export type ArcPath = { from: { x: number; y: number }; ctrl: { x: number; y: number }; to: { x: number; y: number } };

export const arcD = (a: ArcPath) => `M ${a.from.x} ${a.from.y} Q ${a.ctrl.x} ${a.ctrl.y}, ${a.to.x} ${a.to.y}`;

/** A point of the quadratic at t (0–1), in box units. */
export function arcPoint(a: ArcPath, t: number): { x: number; y: number } {
  const u = 1 - t;
  return {
    x: u * u * a.from.x + 2 * u * t * a.ctrl.x + t * t * a.to.x,
    y: u * u * a.from.y + 2 * u * t * a.ctrl.y + t * t * a.to.y,
  };
}

/** Box units → percentages of the hero's arc band, for absolutely placed dots. */
export const toPercent = (p: { x: number; y: number }) => ({ left: (p.x / ARC_BOX.w) * 100, top: (p.y / ARC_BOX.h) * 100 });

/** Timing of the one pass: a pause, the flight, the halo (ms). */
export const ARC_TIMING = { delay: 600, travel: 4200, travelPhone: 3200, halo: 600 } as const;

/**
 * cubic-bezier(0.65, 0, 0.35, 1) — the shell's srTravel curve — solved for
 * progress at time fraction x (0–1) by bisection on the curve's x(s).
 */
export function travelEase(x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const [x1, y1, x2, y2] = [0.65, 0, 0.35, 1];
  const bez = (s: number, p1: number, p2: number) => 3 * (1 - s) * (1 - s) * s * p1 + 3 * (1 - s) * s * s * p2 + s * s * s;
  let lo = 0;
  let hi = 1;
  let s = x;
  for (let i = 0; i < 30; i++) {
    s = (lo + hi) / 2;
    if (bez(s, x1, x2) < x) lo = s;
    else hi = s;
  }
  return bez(s, y1, y2);
}
