// ============================================================================
// Component: components/silk-road/tools/SrToolParts.tsx
// Small presentational pieces the Persian tools share (spec design/silk-road/
// specs/tools.md): an amount with its currency code, a status chip that says
// its state in words (never colour alone), a native radio segment for short
// choices and a native select for long ones. No hooks: usable from server
// and client components alike.
// ============================================================================
import React from 'react';
import { toPersianDigits } from '@/lib/fa/format';

export const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

/** 153240.5 → «۱۵۳٬۲۴۰٫۵»: Persian digits, the Arabic thousands and decimal marks. */
export const faAmount = (amount: number): string =>
  toPersianDigits(amount.toLocaleString('en-US', { maximumFractionDigits: 2 }).replace(/,/g, '٬').replace('.', '٫'));

/** «۱۵۳٬۲۴۰ DKK»: Persian digits grouped with the Arabic thousands mark, the code in Latin. */
export function SrMoney({ amount, currency, approx }: { amount: number; currency: string; approx?: boolean }) {
  const n = faAmount(amount);
  return (
    <span className="whitespace-nowrap">
      {approx ? '~' : ''}
      {n}{' '}
      <bdi dir="ltr" className="font-sans text-[0.82em] font-bold tracking-normal">
        {currency}
      </bdi>
    </span>
  );
}

export type ChipTone = 'met' | 'near' | 'miss' | 'neutral' | 'closed';

const TONE: Record<ChipTone, string> = {
  met: 'bg-sr-mulberry text-white',
  near: 'bg-sr-saffron text-sr-mulberry-deep',
  miss: 'bg-white text-sr-mulberry ring-1 ring-sr-mulberry/40',
  neutral: 'bg-sr-blush-tint text-sr-ink-muted ring-1 ring-sr-line-light',
  closed: 'bg-sr-parchment text-sr-mulberry-ink ring-1 ring-sr-line-light',
};

export function SrStatusChip({ tone, children }: { tone: ChipTone; children: React.ReactNode }) {
  return <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[12px] font-extrabold leading-[1.7] ${TONE[tone]}`}>{children}</span>;
}

/** A short choice as native radios drawn as pills (native keyboard and form value). */
export function SrSegment({
  name,
  legend,
  hint,
  options,
  value,
  onChange,
}: {
  name: string;
  legend: React.ReactNode;
  hint?: React.ReactNode;
  options: { id: string; label: React.ReactNode }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <fieldset className="m-0 flex min-w-0 flex-col gap-2 border-0 p-0">
      <legend className="mb-1 p-0 text-[14px] font-extrabold leading-[1.7] text-sr-mulberry">{legend}</legend>
      {hint && <p className="-mt-1 text-[12.5px] leading-[1.75] text-sr-ink-muted">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = o.id === value;
          return (
            <label
              key={o.id}
              className={`relative inline-flex min-h-11 cursor-pointer items-center rounded-full border-[1.5px] px-4 text-[13.5px] font-bold transition-colors duration-150 motion-reduce:transition-none has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry ${
                on ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-line-light bg-white text-sr-mulberry-ink hover:border-sr-saffron hover:bg-sr-blush-tint'
              }`}
            >
              <input type="radio" name={name} value={o.id} checked={on} onChange={() => onChange(o.id)} className="sr-only" />
              {/* One flex item: mixed Persian/Latin runs keep their spaces and order. */}
              <span>{o.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

const SELECT =
  'block w-full min-h-11 rounded-sr-card border-[1.5px] border-sr-ink-muted/70 bg-white px-3.5 py-2 text-[14px] font-bold text-sr-mulberry-ink transition-colors duration-150 hover:border-sr-mulberry focus-visible:border-sr-mulberry ' +
  ringMul;

/** A long choice as a native select. */
export function SrSelect({
  id,
  label,
  hint,
  options,
  value,
  onChange,
  set,
}: {
  id: string;
  label: React.ReactNode;
  hint?: React.ReactNode;
  options: { id: string; label: string }[];
  value: string;
  onChange: (v: string) => void;
  /** Marks the control as set (not «نمی‌دانم»), for the panel's look. */
  set?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="text-[13.5px] font-extrabold leading-[1.7] text-sr-mulberry">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} className={`${SELECT} ${set ? 'border-sr-mulberry bg-sr-blush-tint' : ''}`}>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && (
        <p id={`${id}-hint`} className="text-[12px] leading-[1.7] text-sr-ink-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
