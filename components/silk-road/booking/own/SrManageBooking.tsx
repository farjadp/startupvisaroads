'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrManageBooking.tsx
// The manage view, opened from the signed link /fa/book-meeting#manage=…
// (spec 19-1 §11.4.4). The token lives in the fragment, so it never reaches
// a server log or a Referer; the page reads it and asks the server action.
// Shows the booking, offers cancel with an inline confirm (no modal, focus
// moves to the question and back), then «رزرو زمان تازه».
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { flow as C } from '@/content/fa/booking';
import type { ManageView, CancelOutcome } from '@/lib/booking/service';
import { faGregorianDate, faJalaliDate, faTime, isValidZone } from '@/lib/booking/time';
import { GOLD, PRIMARY, QUIET, STEP_H2 } from './ui';

type Phase = 'loading' | 'ready' | 'asking' | 'cancelling' | 'cancelled' | 'error';

export default function SrManageBooking({
  token,
  tz: deviceTz,
  view: viewAction,
  cancel: cancelAction,
  telegramUrl,
  onRebook,
  onCancelled,
}: {
  token: string;
  tz: string;
  view: (token: string) => Promise<ManageView>;
  cancel: (token: string) => Promise<CancelOutcome>;
  telegramUrl: string;
  onRebook: () => void;
  onCancelled?: () => void;
}) {
  const [view, setView] = useState<ManageView | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [problem, setProblem] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const question = useRef<HTMLParagraphElement>(null);
  const cancelBtn = useRef<HTMLButtonElement>(null);
  const result = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    let live = true;
    viewAction(token)
      .then((v) => {
        if (!live) return;
        setView(v);
        setPhase(v.ok ? 'ready' : 'error');
      })
      .catch(() => {
        if (live) {
          setView({ ok: false, code: 'invalid' });
          setPhase('error');
        }
      });
    return () => {
      live = false;
    };
  }, [token, viewAction]);

  useEffect(() => {
    if (phase !== 'loading') heading.current?.focus();
    // Only when the booking first arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase === 'loading']);

  const doCancel = async () => {
    setPhase('cancelling');
    setProblem(null);
    let out: CancelOutcome = 'failed';
    try {
      out = await cancelAction(token);
    } catch {
      out = 'failed';
    }
    if (out === 'cancelled' || out === 'already') {
      setPhase('cancelled');
      onCancelled?.();
      requestAnimationFrame(() => result.current?.focus());
      return;
    }
    setPhase('ready');
    setProblem(out === 'past' ? C.manage.past : out === 'rate' ? C.review.rate : out === 'invalid' ? C.manage.invalid : C.manage.cancelFailed);
    requestAnimationFrame(() => cancelBtn.current?.focus());
  };

  const ok = view && view.ok ? view : null;
  const t = ok ? Date.parse(ok.start) : 0;
  // The zone the visitor booked in; this device's zone if that one is unknown here.
  const tz = ok && isValidZone(ok.tz) ? ok.tz : deviceTz;

  return (
    <div className="flex flex-col gap-5" aria-busy={phase === 'loading'}>
      <h2 ref={heading} tabIndex={-1} className={STEP_H2}>
        {C.manage.title}
      </h2>

      {phase === 'loading' && (
        <div aria-hidden="true" className="flex flex-col gap-3">
          <span className="h-6 w-2/3 animate-pulse rounded bg-sr-blush motion-reduce:animate-none" />
          <span className="h-24 animate-pulse rounded-sr-panel bg-sr-blush motion-reduce:animate-none" />
        </div>
      )}
      {phase === 'loading' && <p className="sr-only">{C.manage.loading}</p>}

      {view && !view.ok && (
        <div className="flex flex-col items-start gap-3">
          <p className="text-[14.5px] leading-[1.9] text-sr-mulberry-ink">{C.manage.invalid}</p>
          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={onRebook} className={PRIMARY}>
              {C.manage.rebook}
            </button>
            <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={QUIET}>
              تلگرام
            </a>
          </div>
        </div>
      )}

      {ok && (
        <div className="flex flex-col gap-4">
          <div className="rounded-sr-ticket border border-sr-line-light bg-sr-paper-warm p-5">
            <p className="text-[13px] font-bold text-sr-ink-muted">{C.manage.hello(ok.firstName)}</p>
            <p className="mt-1 text-[18px] font-black leading-[1.6] text-sr-mulberry">{C.manage.when(faJalaliDate(t, tz), faTime(t, tz))}</p>
            <p className="text-[13px] font-bold text-sr-ink-muted">{faGregorianDate(t, tz)}</p>
            <p dir="ltr" className="mt-2 text-end font-sr-num text-[15px] font-bold tracking-[0.1em] text-sr-gold-ink">
              {ok.ref}
            </p>
          </div>

          {ok.status === 'CANCELLED' || phase === 'cancelled' ? (
            <div className="flex flex-col items-start gap-3">
              <p ref={result} tabIndex={-1} role="status" className="text-[15px] font-black text-sr-mulberry focus:outline-none">
                {phase === 'cancelled' ? C.manage.cancelledNow : C.manage.cancelled}
              </p>
              <button type="button" onClick={onRebook} className={PRIMARY}>
                {C.manage.rebook}
              </button>
            </div>
          ) : ok.status === 'PAST' ? (
            <div className="flex flex-col items-start gap-3">
              <p className="text-[14.5px] font-bold text-sr-mulberry-ink">{C.manage.past}</p>
              <button type="button" onClick={onRebook} className={PRIMARY}>
                {C.manage.rebook}
              </button>
            </div>
          ) : phase === 'asking' || phase === 'cancelling' ? (
            <div className="flex flex-col items-start gap-3 rounded-sr-panel border border-sr-danger/30 bg-sr-danger/[0.04] p-4">
              <p ref={question} tabIndex={-1} className="text-[14.5px] font-bold leading-[1.9] text-sr-mulberry-ink focus:outline-none">
                {C.manage.cancelConfirm}
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  aria-disabled={phase === 'cancelling' || undefined}
                  onClick={() => {
                    if (phase === 'asking') void doCancel();
                  }}
                  className={`${PRIMARY} !bg-sr-danger hover:!bg-sr-danger/90`}
                >
                  {phase === 'cancelling' ? C.manage.cancelling : C.manage.cancelYes}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (phase === 'cancelling') return;
                    setPhase('ready');
                    requestAnimationFrame(() => cancelBtn.current?.focus());
                  }}
                  className={QUIET}
                >
                  {C.manage.cancelNo}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-3">
              <button
                ref={cancelBtn}
                type="button"
                onClick={() => {
                  setPhase('asking');
                  requestAnimationFrame(() => question.current?.focus());
                }}
                className={GOLD}
              >
                {C.manage.cancel}
              </button>
              <button type="button" onClick={onRebook} className={QUIET}>
                {C.manage.close}
              </button>
            </div>
          )}
          {problem && (
            <p role="alert" className="text-[13.5px] font-bold text-sr-danger">
              {problem}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
