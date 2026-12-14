// ============================================================================
// Component: components/silk-road/SrClip.tsx
// The gold binder clip of the Silk Road paper objects (Stitch home .sr-clip):
// a saffron jaw with a gold-dark spine and two navy wire handles standing
// above it. Used by the home folder (SrFolder) and the programme page's
// manuscript (SrManuscript). Decorative: aria-hidden, no pointer events.
// Placement, size and turn come from `className`.
// ============================================================================
import React from 'react';

export default function SrClip({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 56 64"
      className={`pointer-events-none drop-shadow-[0_5px_5px_theme(colors.sr.mulberry/35%)] ${className}`}
    >
      <path d="M15 28 L11.5 8 Q11 3 16 3 L21 3 Q25.5 3 25 8 L23 26" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-sr-mulberry" />
      <path d="M41 28 L44.5 8 Q45 3 40 3 L35 3 Q30.5 3 31 8 L33 26" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-sr-mulberry" />
      <path d="M8 27 L48 27 L54 59 Q54.5 63 50.5 63 L5.5 63 Q1.5 63 2 59 Z" strokeWidth="1.5" className="fill-sr-saffron stroke-sr-gold-dark" />
      <rect x="6.5" y="24" width="43" height="7" rx="3.5" strokeWidth="1" className="fill-sr-gold-dark stroke-sr-mulberry/40" />
      <path d="M9 36 L47 36" strokeWidth="1.5" strokeLinecap="round" className="stroke-sr-parchment/50" />
      <path d="M4 56 L52 56" strokeWidth="1" className="stroke-sr-gold-dark/70" />
    </svg>
  );
}
