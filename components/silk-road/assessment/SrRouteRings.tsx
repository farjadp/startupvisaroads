'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrRouteRings.tsx
// The route on the quiz's visual pane (spec 07 §8, §12.3): a dotted gold road
// from the first ring (right, RTL) to the last. The road is revealed up to
// the open question through a mask whose dash length is the progress (an SVG
// attribute, not a style; CSS transitions it, reduced motion jumps). On a
// result the last ring grows and carries the destination's flag; for
// «هنوز زود است» the road stops one ring short and the last ring stays
// hollow. Decorative: aria-hidden.
// ============================================================================
import React, { useId } from 'react';
import Flag from '@/components/fa/Flag';
import type { FlagCode } from '@/lib/fa/flags';

const W = 540;
const H = 138;

export function ringPoints(count: number): { x: number; y: number }[] {
  const n = Math.max(1, count);
  return Array.from({ length: n }, (_, i) => ({
    x: n === 1 ? W / 2 : 495 - (i * (495 - 45)) / (n - 1),
    y: i % 2 === 0 ? 84 : 52,
  }));
}

function roadPath(pts: { x: number; y: number }[]): string {
  if (pts.length < 2) return '';
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2;
    d += ` C ${mx} ${a.y}, ${mx} ${b.y}, ${b.x} ${b.y}`;
  }
  return d;
}

/**
 * Tailwind needs whole class names: the flag badge sits on the last ring,
 * always at x 45 of 540; its y is 84 of 138 when the last index is even
 * (7 rings in v1), 52 when it is odd (the v2 finder's ring count varies).
 */
const FLAG_POS = { even: 'left-[8.33%] top-[60.9%]', odd: 'left-[8.33%] top-[37.7%]' } as const;

export default function SrRouteRings({
  count,
  current,
  progress,
  done,
  flag,
  final,
}: {
  count: number;
  /** Open ring index, or -1 on a result. */
  current: number;
  /** 0–1, how far the gold road is drawn. */
  progress: number;
  /** Which rings are answered. */
  done: boolean[];
  flag?: FlagCode | null;
  /** True on a result: the last ring becomes the destination. */
  final?: boolean;
}) {
  const uid = useId().replace(/[^A-Za-z0-9_-]/g, '');
  const pts = ringPoints(count);
  const d = roadPath(pts);
  const last = pts[pts.length - 1];
  const showFlag = final && flag;
  return (
    <div aria-hidden="true" className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" fill="none">
        <defs>
          <mask id={`road-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <path
              d={d}
              pathLength={1}
              strokeDasharray={`${progress} 1`}
              strokeWidth="12"
              strokeLinecap="round"
              className="stroke-white transition-[stroke-dasharray] duration-500 ease-[cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none"
            />
          </mask>
        </defs>
        <path d={d} strokeWidth="2" strokeDasharray="0.1 8" strokeLinecap="round" className="stroke-white/30" />
        <path d={d} mask={`url(#road-${uid})`} strokeWidth="3" strokeDasharray="0.1 8" strokeLinecap="round" className="stroke-sr-saffron" />
        {pts.map((p, i) => {
          const isLast = i === pts.length - 1;
          const isCurrent = i === current;
          const isDone = done[i];
          if (isLast && showFlag) return <circle key={i} cx={p.x} cy={p.y} r={18} strokeWidth="2.5" className="fill-sr-mulberry-deep stroke-sr-saffron" />;
          return (
            <g key={i} className={`origin-center transition-transform duration-150 motion-reduce:transition-none [transform-box:fill-box] ${isCurrent ? 'scale-[1.36]' : 'scale-100'}`}>
              <circle
                cx={p.x}
                cy={p.y}
                r={5.5}
                strokeWidth="2"
                className={isCurrent ? 'fill-sr-saffron stroke-white' : isDone ? 'fill-sr-saffron stroke-sr-saffron' : 'fill-sr-mulberry-deep stroke-white/60'}
              />
            </g>
          );
        })}
      </svg>
      {showFlag && last && (
        <span className={`absolute grid aspect-square w-[6.2%] -translate-x-1/2 -translate-y-1/2 place-items-center overflow-hidden rounded-full ${(count - 1) % 2 === 0 ? FLAG_POS.even : FLAG_POS.odd}`}>
          <Flag code={flag} className="h-full w-auto max-w-none" />
        </span>
      )}
    </div>
  );
}
