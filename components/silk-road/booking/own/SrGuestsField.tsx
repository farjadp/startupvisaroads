'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrGuestsField.tsx
// «همراهان در جلسه» (15 Dec 2026, Farjad): up to five more emails; Google
// invites each of them to the same Meet. Starts with no rows and an «add»
// button, so the form stays short for someone coming alone.
// ============================================================================
import React, { useRef } from 'react';
import { Plus, UserPlus, X } from 'lucide-react';
import { MAX_GUESTS } from '@/lib/booking/schema';
import { RING } from './ui';
import { useBookingCopy } from './copy';

export default function SrGuestsField({ value, onChange, error }: { value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const C = useBookingCopy().flow;
  const list = useRef<HTMLUListElement>(null);
  const add = () => {
    if (value.length >= MAX_GUESTS) return;
    onChange([...value, '']);
    requestAnimationFrame(() => list.current?.querySelector<HTMLInputElement>('li:last-child input')?.focus());
  };
  return (
    <fieldset id="booking-guests" tabIndex={-1} className="flex flex-col gap-3 rounded-sr-panel border border-sr-line-light p-4 focus:outline-none" aria-describedby={`booking-guests-hint${error ? ' booking-guests-error' : ''}`}>
      <legend className="flex items-center gap-2 px-1 text-[13.5px] font-extrabold text-sr-mulberry">
        <UserPlus aria-hidden="true" className="size-4" />
        {C.details.guests}
      </legend>
      <p id="booking-guests-hint" className="text-[12.5px] leading-[1.8] text-sr-ink-muted">
        {C.details.guestsHint}
      </p>
      {value.length > 0 && (
        <ul ref={list} className="grid gap-2 md:grid-cols-2">
          {value.map((g, i) => (
            <li key={i} className="flex items-center gap-2">
              <input
                type="email"
                dir="ltr"
                inputMode="email"
                autoComplete="off"
                aria-label={C.details.guestN(i + 1)}
                placeholder="name@gmail.com"
                value={g}
                maxLength={200}
                aria-invalid={error ? true : undefined}
                onChange={(e) => onChange(value.map((x, j) => (j === i ? e.target.value : x)))}
                className="block min-h-11 w-full min-w-0 rounded-sr-card border-[1.5px] border-sr-ink-muted/70 bg-white px-3 py-2 text-[14.5px] text-sr-mulberry-ink placeholder:text-sr-ink-muted hover:border-sr-mulberry focus-visible:border-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry aria-[invalid=true]:border-sr-danger"
              />
              <button
                type="button"
                aria-label={C.details.guestRemove(i + 1)}
                onClick={() => onChange(value.filter((_, j) => j !== i))}
                className={`grid size-11 shrink-0 place-items-center rounded-full text-sr-ink-muted hover:bg-sr-blush-tint hover:text-sr-danger ${RING}`}
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {value.length < MAX_GUESTS ? (
        <button
          type="button"
          onClick={add}
          className={`inline-flex min-h-11 items-center gap-2 self-start rounded-full border-[1.5px] border-dashed border-sr-mulberry/50 px-4 text-[13.5px] font-extrabold text-sr-mulberry hover:border-sr-mulberry hover:bg-sr-blush-tint ${RING}`}
        >
          <Plus aria-hidden="true" className="size-4" />
          {C.details.guestAdd}
        </button>
      ) : (
        <p className="text-[12.5px] font-bold text-sr-ink-muted">{C.details.guestsFull}</p>
      )}
      {error && (
        <p id="booking-guests-error" className="text-[13px] font-bold text-sr-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}
