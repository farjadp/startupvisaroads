// ============================================================================
// Component: components/silk-road/SrStamp.tsx
// The Silk Road passport-style stamp (Stitch home .sr-stamp): a 2px navy
// frame on saffron, 11px / 900, turned −3°. The home folder stamps each
// sheet with it; the programme hero stamps a changed, paused or closed
// programme beside its flag pill (spec 03 §12.2).
//
// `press` lands it once (scale 1.15 → 1, −8° → −3°, 250 ms, 400 ms after the
// headline); static at −3° under reduced motion. The words always repeat
// text that is visible elsewhere, so the stamp is aria-hidden by default.
// `tone="closed"` and `"paused"` add an inner dashed rule, like a cancel mark.
// ============================================================================
import React from 'react';

export type StampTone = 'changed' | 'paused' | 'closed' | 'plain';

export default function SrStamp({
  children,
  tone = 'plain',
  press = false,
  small = false,
  className = '',
}: {
  children: React.ReactNode;
  tone?: StampTone;
  press?: boolean;
  small?: boolean;
  className?: string;
}) {
  const motion = press ? 'motion-safe:animate-sr-stamp' : '';
  const cancel = tone === 'paused' || tone === 'closed';
  return (
    <span
      aria-hidden="true"
      className={`relative inline-block -rotate-3 rounded-[4px] border-2 border-sr-mulberry bg-sr-saffron font-black text-sr-mulberry ${
        small ? 'px-2 py-0 text-[10px] leading-[1.7]' : 'px-3 py-1 text-[11px] leading-[1.85]'
      } ${motion} ${className}`}
    >
      {cancel && <span className="pointer-events-none absolute inset-[2px] rounded-[2px] border border-dashed border-sr-mulberry/45" />}
      <span className="relative">{children}</span>
    </span>
  );
}
