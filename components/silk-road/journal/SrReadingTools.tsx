'use client';
// ============================================================================
// Component: components/silk-road/journal/SrReadingTools.tsx
// Reading tools (spec 12 §5d–5e): text size in eight rem steps (so the
// browser's font setting and page zoom still apply; written as a
// data-text-step attribute on the reading column, never an inline style),
// copy the canonical link, and share links built on the server (work
// without JS). Limits are aria-disabled, not disabled, so focus stays.
// Status regions are in the DOM from the start and empty until used.
// ============================================================================
import React, { useEffect, useId, useState } from 'react';
import { nextStep, TEXT_STEPS } from '@/lib/silk-road/journal';
import { journalWordsFor, journalDigits, focusNavy, type JournalLocale } from './ui';

export type ShareLink = { label: string; href: string; name: string };

const btn = `inline-flex h-11 min-w-11 items-center justify-center rounded-full border border-sr-line-light bg-white px-3 text-[13.5px] font-black text-sr-navy transition-colors duration-150 hover:border-sr-saffron aria-disabled:cursor-not-allowed aria-disabled:opacity-45 aria-disabled:hover:border-sr-line-light ${focusNavy}`;

export default function SrReadingTools({
  targetId,
  canonicalUrl,
  share,
  variant,
  textSize = true,
  locale = 'fa',
}: {
  targetId: string;
  canonicalUrl: string;
  share: ShareLink[];
  variant: 'card' | 'row';
  textSize?: boolean;
  locale?: JournalLocale;
}) {
  const w = journalWordsFor(locale);
  const digits = journalDigits(locale);
  const [step, setStep] = useState<number | null>(null);
  const [sizeStatus, setSizeStatus] = useState('');
  const [copy, setCopy] = useState<'idle' | 'done' | 'error'>('idle');
  const statusId = useId();

  // The default step follows the CSS default: 3 from 640px up, 2 below.
  useEffect(() => {
    const el = document.getElementById(targetId);
    const attr = el?.dataset.textStep;
    setStep(attr ? Number(attr) : window.matchMedia('(min-width: 640px)').matches ? 3 : 2);
  }, [targetId]);

  const change = (delta: 1 | -1) => {
    if (step === null) return;
    const next = nextStep(step, delta);
    if (next === step) return;
    setStep(next);
    document.querySelectorAll<HTMLElement>(`#${targetId}, [data-text-follow="${targetId}"]`).forEach((el) => {
      el.dataset.textStep = String(next);
    });
    // Other tool bars on the page follow the same step.
    window.dispatchEvent(new CustomEvent('sr-text-step', { detail: next }));
    setSizeStatus(w.textStep(digits(next + 1)));
  };

  useEffect(() => {
    const on = (e: Event) => setStep((e as CustomEvent<number>).detail);
    window.addEventListener('sr-text-step', on);
    return () => window.removeEventListener('sr-text-step', on);
  }, []);

  const doCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(canonicalUrl);
      else {
        const t = document.createElement('textarea');
        t.value = canonicalUrl;
        t.setAttribute('readonly', '');
        t.className = 'fixed -start-[9999px]';
        document.body.appendChild(t);
        t.select();
        const ok = document.execCommand('copy');
        t.remove();
        if (!ok) throw new Error('copy');
      }
      setCopy('done');
    } catch {
      setCopy('error');
    }
    window.setTimeout(() => setCopy('idle'), 2600);
  };

  const atMin = step !== null && step <= 0;
  const atMax = step !== null && step >= TEXT_STEPS - 1;

  return (
    <div className={variant === 'card' ? 'flex flex-col gap-4 rounded-sr-strip border border-sr-line-light bg-white p-4' : 'flex flex-wrap items-center gap-x-5 gap-y-3'}>
      {textSize && (
        <div className="flex items-center gap-2">
          <span className="text-[12.5px] font-extrabold text-sr-ink-muted">{w.textSize}</span>
          <div className="flex items-center gap-1.5" dir="ltr">
            <button type="button" aria-label={w.smaller} aria-disabled={atMin || undefined} onClick={() => !atMin && change(-1)} className={btn}>
              A−
            </button>
            <button type="button" aria-label={w.larger} aria-disabled={atMax || undefined} onClick={() => !atMax && change(1)} className={btn}>
              A+
            </button>
          </div>
          <p role="status" className="sr-only">
            {sizeStatus}
          </p>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12.5px] font-extrabold text-sr-ink-muted">{w.share}</span>
        <button
          type="button"
          onClick={doCopy}
          aria-describedby={statusId}
          className={`${btn} gap-1.5 ${copy === 'done' ? '!border-sr-navy !bg-sr-navy !text-sr-saffron-soft' : ''}`}
        >
          {copy === 'done' ? (
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current stroke-2">
              <path d="M3 8.5l3 3 7-7" />
            </svg>
          ) : (
            <svg aria-hidden="true" viewBox="0 0 16 16" className="h-4 w-4 fill-none stroke-current stroke-[1.6]">
              <path d="M6.5 9.5l3-3M7 4.5l1.2-1.2a2.6 2.6 0 013.7 3.7L10.7 8.2M9 11.5l-1.2 1.2a2.6 2.6 0 01-3.7-3.7L5.3 7.8" />
            </svg>
          )}
          {w.copy}
        </button>
        {share.map((s) => (
          <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`${s.name}: ${s.label}`} className={btn}>
            {s.name}
          </a>
        ))}
        <p id={statusId} role="status" className="sr-only">
          {copy === 'done' ? w.copied : copy === 'error' ? w.copyFailed : ''}
        </p>
      </div>
    </div>
  );
}
