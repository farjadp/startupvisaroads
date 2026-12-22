'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrPhoneField.tsx
// Phone with a country-code picker (15 Dec 2026, Farjad): Iran selected by
// default, then the common countries, then every other one with its code.
// The reader types the national number only; the value handed up is E.164
// («+989121234567»), which lib/booking/schema.ts checks as before. The
// picker is a native <select> (keyboard, screen readers and phone wheels
// for free) under a compact flag + code face.
// ============================================================================
import React, { useMemo, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useBookingCopy } from './copy';
import { dialOptions, joinPhone, splitPhone } from '@/lib/booking/dial-codes';

const flag = (iso: string) => String.fromCodePoint(...[...iso].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

export default function SrPhoneField({
  id,
  label,
  value,
  onChange,
  hint,
  error,
  requiredLabel,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (e164: string) => void;
  hint?: string;
  error?: string;
  requiredLabel?: string;
}) {
  const copy = useBookingCopy();
  const C = copy.flow;
  const options = useMemo(() => dialOptions(copy.locale), [copy.locale]);
  const initial = splitPhone(value, copy.phone.preferIso);
  const [iso, setIso] = useState(initial.iso);
  const [local, setLocal] = useState(initial.local);
  const current = options.find((o) => o.iso === iso) ?? options[0];
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errId].filter(Boolean).join(' ') || undefined;

  const border = error ? 'border-sr-danger' : 'border-sr-ink-muted/70 hover:border-sr-mulberry focus-within:border-sr-mulberry';

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13.5px] font-extrabold text-sr-mulberry">
        {label}
        {requiredLabel && <span className="ms-1.5 text-[12px] font-bold text-sr-ink-muted">({requiredLabel})</span>}
      </label>
      <div dir="ltr" className={`flex min-h-12 items-stretch overflow-hidden rounded-sr-card border-[1.5px] bg-white transition-colors duration-150 ${border}`}>
        <div className="relative flex shrink-0 items-center gap-1.5 border-e border-sr-line-light bg-sr-blush-tint px-3 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-sr-mulberry">
          <span aria-hidden="true" className="text-[18px] leading-none">
            {/* The IR flag emoji shows the Islamic Republic's flag: Iran always gets the lion and sun (Farjad's rule). */}
            {current.iso === 'IR' ? <img src="/fa/img/iran-flag.webp" alt="" width={24} height={18} className="block h-[18px] w-6 rounded-[2px]" /> : flag(current.iso)}
          </span>
          <span aria-hidden="true" className="text-[14.5px] font-bold tabular-nums text-sr-mulberry">
            +{current.code}
          </span>
          <ChevronDown aria-hidden="true" className="size-4 text-sr-ink-muted" />
          <select
            aria-label={`${C.details.country} — ${label}`}
            value={iso}
            onChange={(e) => {
              setIso(e.target.value);
              onChange(joinPhone(e.target.value, local));
            }}
            className="absolute inset-0 cursor-pointer opacity-0"
          >
            {options.map((o) => (
              <option key={o.iso} value={o.iso}>
                {`${o.iso === 'IR' ? '' : `${flag(o.iso)} `}${o.name} (+${o.code})`}
              </option>
            ))}
          </select>
        </div>
        <input
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder={iso === copy.phone.preferIso ? copy.phone.placeholder : ''}
          value={local}
          maxLength={20}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(e) => {
            setLocal(e.target.value);
            onChange(joinPhone(iso, e.target.value));
          }}
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-[15px] text-sr-mulberry-ink placeholder:text-sr-ink-muted focus-visible:outline-none"
        />
      </div>
      {hint && (
        <p id={hintId} className="text-[12.5px] leading-[1.7] text-sr-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errId} className="text-[13px] font-bold leading-[1.7] text-sr-danger">
          {error}
        </p>
      )}
    </div>
  );
}
