// ============================================================================
// Component: components/silk-road/SrChoiceCard.tsx
// One answer card (Stitch .wp-option-btn + .wp-radio-dot; spec 07 §4, §5).
//   radio    — role="radio" with aria-checked; the parent radiogroup owns the
//              roving tabindex and the RTL arrow keys (lib/silk-road/keys).
//   checkbox — a real <input type="checkbox"> inside its <label>: native
//              keyboard, native form value, the card only draws it.
// Focus ring is mulberry (white surface). Touch target ≥ 52px.
// ============================================================================
import React from 'react';

/** Shared with the booking intake (spec 19-1): same card, as a button. */
export const CARD =
  'group flex w-full min-h-[52px] cursor-pointer items-start gap-3.5 rounded-sr-strip border-[1.5px] px-4 py-2.5 text-start sm:px-[18px] sm:py-3.5 transition-colors duration-150 motion-reduce:transition-none';
export const ON = 'border-sr-mulberry bg-sr-blush shadow-[inset_0_0_0_1px_theme(colors.sr.mulberry)]';
export const OFF = 'border-sr-line-light bg-white hover:border-sr-saffron hover:bg-sr-blush-tint';

function Text({ label, detail }: { label: React.ReactNode; detail?: string }) {
  return (
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[15px] font-bold leading-[1.7] text-sr-mulberry-ink">{label}</span>
      {detail && <span className="text-[13px] font-medium leading-[1.7] text-sr-ink-muted">{detail}</span>}
    </span>
  );
}

export function SrRadioCard({
  checked,
  label,
  detail,
  tabIndex,
  onSelect,
  onKeyDown,
  buttonRef,
}: {
  checked: boolean;
  label: React.ReactNode;
  detail?: string;
  tabIndex: number;
  onSelect: () => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => void;
  buttonRef?: (el: HTMLDivElement | null) => void;
}) {
  return (
    <div
      ref={buttonRef}
      role="radio"
      aria-checked={checked}
      tabIndex={tabIndex}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={`${CARD} ${checked ? ON : OFF} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry`}
    >
      <span aria-hidden="true" className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 ${checked ? 'border-sr-mulberry' : 'border-sr-ink-muted'}`}>
        <span className={`size-2.5 rounded-full bg-sr-mulberry transition-transform duration-150 motion-reduce:transition-none ${checked ? 'scale-100' : 'scale-0'}`} />
      </span>
      <Text label={label} detail={detail} />
    </div>
  );
}

export function SrCheckCard({
  name,
  value,
  checked,
  label,
  detail,
  onChange,
}: {
  name: string;
  value: string;
  checked: boolean;
  label: string;
  detail?: string;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className={`relative ${CARD} ${checked ? ON : OFF} has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry`}>
      <input type="checkbox" name={name} value={value} checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className={`mt-1 grid size-5 shrink-0 place-items-center rounded-[5px] border-2 ${checked ? 'border-sr-mulberry bg-sr-mulberry' : 'border-sr-ink-muted bg-white'}`}>
        <svg viewBox="0 0 12 12" className={`size-3 ${checked ? 'opacity-100' : 'opacity-0'}`} fill="none">
          <path d="M2 6.5 5 9l5-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="stroke-sr-saffron" />
        </svg>
      </span>
      <Text label={label} detail={detail} />
    </label>
  );
}
