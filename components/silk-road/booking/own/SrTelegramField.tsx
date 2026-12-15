'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrTelegramField.tsx
// Telegram id with a fixed «@» in front (15 Dec 2026, Farjad): the reader
// types the id only. A pasted «@name» or «t.me/name» is cleaned as typed.
// ============================================================================
import React from 'react';

const clean = (raw: string) =>
  raw
    .trim()
    .replace(/^https?:\/\/t\.me\//i, '')
    .replace(/^t\.me\//i, '')
    .replace(/^@+/, '')
    .replace(/\s+/g, '');

export default function SrTelegramField({
  id,
  label,
  value,
  onChange,
  hint,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
  error?: string;
}) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errId = error ? `${id}-error` : undefined;
  const border = error ? 'border-sr-danger' : 'border-sr-ink-muted/70 hover:border-sr-mulberry focus-within:border-sr-mulberry';
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13.5px] font-extrabold text-sr-mulberry">
        {label}
      </label>
      <div dir="ltr" className={`flex min-h-12 items-stretch overflow-hidden rounded-sr-card border-[1.5px] bg-white transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry ${border}`}>
        <span aria-hidden="true" className="grid place-items-center border-e border-sr-line-light bg-sr-blush-tint px-3.5 text-[16px] font-black text-sr-mulberry">
          @
        </span>
        <input
          id={id}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="username"
          value={clean(value)}
          maxLength={40}
          aria-invalid={error ? true : undefined}
          aria-describedby={[hintId, errId].filter(Boolean).join(' ') || undefined}
          onChange={(e) => onChange(clean(e.target.value))}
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
