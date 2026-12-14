// ============================================================================
// components/silk-road/buttons.ts
// The two pill buttons of templates 19, 21 and 22 on light surfaces
// (spec 19 §5.3): gold primary and navy outline, 44px+, mulberry focus ring.
// ============================================================================
const base =
  'inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full px-6 py-2 text-center transition-[background-color,transform] duration-150 active:translate-y-px sm:w-auto focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';

export const goldPill = `${base} bg-sr-saffron text-sm font-black text-sr-mulberry-deep hover:bg-sr-saffron-soft`;
export const outlinePill = `${base} border-[1.5px] border-sr-mulberry bg-white text-[13.5px] font-extrabold text-sr-mulberry hover:bg-sr-blush-tint`;
export const textLink =
  'inline-flex min-h-11 items-center gap-1.5 rounded-sm font-extrabold text-sr-mulberry underline decoration-sr-saffron underline-offset-4 hover:text-sr-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry';
