// ============================================================================
// components/silk-road/booking/own/ui.ts
// Class strings shared by the own-booking steps. Focus ring: mulberry on the
// white workspace (saffron fails there, 2.40:1). Targets ≥ 44px.
// Waiting (aria-disabled) buttons keep AA text: ink-muted on blush 4.98:1;
// busy gold stays saffron-soft with mulberry-deep text (no opacity fade).
// ============================================================================
export const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

export const PRIMARY = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sr-mulberry px-7 py-3 text-[15px] font-black text-white transition-[background-color,transform] duration-150 hover:bg-sr-mulberry-deep active:translate-y-px aria-disabled:cursor-not-allowed aria-disabled:bg-sr-blush aria-disabled:text-sr-ink-muted aria-disabled:ring-1 aria-disabled:ring-inset aria-disabled:ring-sr-line-light aria-disabled:hover:bg-sr-blush motion-reduce:transition-none ${RING}`;

export const GOLD = `inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-sr-saffron px-7 py-3 text-[15px] font-black text-sr-mulberry-deep transition-[background-color,transform] duration-150 hover:bg-sr-saffron-soft active:translate-y-px aria-disabled:cursor-progress aria-disabled:bg-sr-saffron-soft motion-reduce:transition-none ${RING}`;

export const QUIET = `inline-flex min-h-11 items-center gap-1.5 rounded-sm px-1 text-[14px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${RING}`;

export const STEP_H2 = 'scroll-mt-32 text-[clamp(21px,2vw,25px)] font-black leading-[1.4] text-sr-mulberry focus:outline-none';
export const STEP_LEAD = 'mt-1.5 text-[14.5px] leading-[1.9] text-sr-ink-muted';
