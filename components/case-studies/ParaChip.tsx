'use client';
// ============================================================================
// components/case-studies/ParaChip.tsx
// The ¶ chip after every claim. A real button (aria-expanded/aria-controls)
// that reveals the exact quote from the cited paragraph. The quote is the
// decision's own English text; on Persian pages it keeps LTR and is labelled
// as the original.
//
// `look` (website v2, spec 14 §4): `silk` is the brass tag on light paper,
// `silk-navy` the same on the navy hero. The default renders exactly as live.
// ============================================================================
import React, { useId, useState } from 'react';

type Props = {
  label: string;
  ariaLabel: string;
  heading: string;
  quote: string;
  /** Persian pages: label shown above the English original. */
  originalLabel?: string;
  look?: 'docket' | 'silk' | 'silk-navy';
};

const LOOKS = {
  docket: {
    chip: 'border-ink focus-visible:outline-offset-2 focus-visible:outline-ink',
    open: 'bg-ink text-paper',
    closed: 'hover:bg-[#E5E3DD]',
    block: 'border-ink bg-acid px-4 py-3 text-sm text-ink',
    head: '',
  },
  silk: {
    chip: 'border-sr-gold-ink/60 font-extrabold text-sr-gold-ink focus-visible:outline-offset-[3px] focus-visible:outline-sr-navy',
    open: 'border-sr-mulberry bg-sr-mulberry !text-sr-saffron',
    closed: 'hover:bg-sr-saffron/15',
    block: 'break-words rounded-e-sr-row border-sr-saffron bg-sr-blush-tint px-4 py-3 text-sm text-sr-ink motion-safe:animate-sr-fade motion-safe:[animation-duration:150ms]',
    head: 'text-sr-gold-ink',
  },
  'silk-navy': {
    chip: 'border-sr-saffron-soft/60 font-extrabold text-sr-saffron-soft focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron',
    open: 'border-sr-saffron bg-sr-saffron !text-sr-mulberry-deep',
    closed: 'hover:bg-white/10',
    block: 'break-words rounded-e-sr-row border-sr-saffron bg-sr-mulberry-deep/70 px-4 py-3 text-sm font-normal text-white motion-safe:animate-sr-fade motion-safe:[animation-duration:150ms]',
    head: 'text-sr-saffron-soft',
  },
} as const;

export default function ParaChip({ label, ariaLabel, heading, quote, originalLabel, look = 'docket' }: Props) {
  const L = LOOKS[look];
  const [open, setOpen] = useState(false);
  const id = useId();
  if (!quote) return null;

  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
        className={`relative ms-1.5 inline-flex min-h-6 items-center whitespace-nowrap rounded-full border ${look === 'docket' ? 'border-ink' : L.chip} px-2 align-baseline text-xs font-bold leading-none transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-2.5 after:content-[''] focus-visible:outline focus-visible:outline-2 ${
          look === 'docket' ? 'focus-visible:outline-offset-2 focus-visible:outline-ink' : ''
        } ${open ? L.open : L.closed}`}
      >
        {label}
      </button>
      {/* `block` would override the hidden attribute, so display follows state. */}
      <span id={id} hidden={!open} className={`${open ? 'block' : 'hidden'} my-3 border-s-[3px] ${L.block}`}>
        <span className={look === 'docket' ? 'mb-1 block text-xs font-bold' : `mb-1 block text-xs font-bold ${L.head}`}>
          {heading}
          {originalLabel ? ` · ${originalLabel}` : ''}
        </span>
        <q lang="en" dir="ltr" className="block text-start font-sans leading-relaxed [quotes:none]">
          {quote}
        </q>
      </span>
    </>
  );
}
