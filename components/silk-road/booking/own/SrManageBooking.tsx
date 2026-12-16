'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrManageBooking.tsx
// The manage view, opened from the signed link /fa/book-meeting#manage=…
// (spec 19-1 §11.4.4). The token lives in the fragment, so it never reaches
// a server log or a Referer; the page reads it and asks the server action.
// Shows the booking as the confirmation's pass (time with the zone name and
// offset, the reference on the stub), offers cancel with an inline confirm (no modal, focus
// moves to the question and back), then «رزرو زمان تازه».
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import type { ManageView, CancelOutcome } from '@/lib/booking/service';
import { isValidZone, offsetLabel } from '@/lib/booking/time';
import SrPerforation from '../../SrPerforation';
import { RefBars } from './SrBookingConfirmed';
import { GOLD, PRIMARY, QUIET, STEP_H2 } from './ui';
import { useBookingCopy } from './copy';

type Phase = 'loading' | 'ready' | 'asking' | 'cancelling' | 'cancelled' | 'error';

export default function SrManageBooking({
  token,
  tz: deviceTz,
  view: viewAction,
  cancel: cancelAction,
  telegramUrl,
  onRebook,
  onCancelled,
  zoneNameOf,
}: {
  token: string;
  tz: string;
  /** Persian name of a zone («تهران»), else its IANA id. */
  zoneNameOf: (tz: string) => string;
  view: (token: string) => Promise<ManageView>;
  cancel: (token: string) => Promise<CancelOutcome>;
  telegramUrl: string;
  onRebook: () => void;
  onCancelled?: () => void;
}) {
  const copy = useBookingCopy();
  const C = copy.flow;
  const { fmt } = copy;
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
  const zoneName = zoneNameOf(tz);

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
              {copy.telegram}
            </a>
          </div>
        </div>
      )}

      {ok && (
        <div className="flex flex-col gap-4">
          {/* The same pass as the confirmation (design QA 9): main part, perforation, stub with the reference. */}
          <div
            className={`overflow-hidden rounded-sr-ticket bg-white shadow-sr-desk ring-1 ring-sr-line-light motion-safe:animate-sr-card-in lg:grid lg:grid-cols-[minmax(0,1fr)_auto_200px] ${
              ok.status !== 'CONFIRMED' || phase === 'cancelled' ? 'opacity-80 grayscale-[35%]' : ''
            }`}
          >
            <div className="flex flex-col gap-4 p-5 sm:p-6">
              <p className="text-[13px] font-bold text-sr-ink-muted">{C.manage.hello(ok.firstName)}</p>
              <dl className="m-0 grid grid-cols-2 gap-x-5 gap-y-4 rounded-sr-panel bg-sr-blush-tint p-4">
                <div className="col-span-2 flex flex-col-reverse gap-0.5">
                  <dt className="text-[12px] font-bold text-sr-ink-muted">{C.done.date}</dt>
                  <dd className="m-0 text-[15.5px] font-black leading-[1.6] text-sr-mulberry">
                    {fmt.date(t, tz)}
                    {fmt.date2(t, tz) !== null && <span className="block text-[12.5px] font-bold text-sr-ink-muted">{fmt.date2(t, tz)}</span>}
                  </dd>
                </div>
                <div className="flex flex-col-reverse gap-0.5">
                  <dt className="text-[12px] font-bold text-sr-ink-muted">{C.done.time}</dt>
                  <dd className="m-0 text-[18px] font-black leading-[1.4] tabular-nums text-sr-mulberry">
                    {C.manage.timeRange(fmt.time(t, tz), fmt.time(Date.parse(ok.end), tz))}
                  </dd>
                </div>
                <div className="flex flex-col-reverse gap-0.5">
                  <dt className="text-[12px] font-bold text-sr-ink-muted">{C.done.zone}</dt>
                  <dd className="m-0 text-[14px] font-extrabold leading-[1.6] text-sr-mulberry">
                    {zoneName}
                    <span className="block text-[12px] font-bold text-sr-ink-muted">
                      <bdi dir="ltr">{offsetLabel(t, tz)}</bdi>
                    </span>
                  </dd>
                </div>
              </dl>
            </div>

            <SrPerforation notch="bg-sr-blush" className="lg:hidden" />
            <div aria-hidden="true" className="relative hidden w-0 border-s-2 border-dashed border-sr-line-light lg:block">
              <span className="absolute -start-[10px] -top-[10px] size-[18px] rounded-full border-[1.5px] border-sr-saffron bg-sr-blush" />
              <span className="absolute -bottom-[10px] -start-[10px] size-[18px] rounded-full border-[1.5px] border-sr-saffron bg-sr-blush" />
            </div>

            <div className="flex flex-col items-center justify-center gap-3 bg-sr-mulberry p-5 text-center">
              <p className="text-[12px] font-bold text-white/75">{C.done.ref}</p>
              <p dir="ltr" className="whitespace-nowrap font-sr-num text-[20px] font-bold tracking-[0.12em] text-sr-saffron">
                {ok.ref}
              </p>
              <RefBars value={ok.ref} />
              <p className="rounded-full bg-white/10 px-3 py-1 text-[12px] font-extrabold text-white">
                {ok.status === 'CANCELLED' || phase === 'cancelled' ? C.manage.stateCancelled : ok.status === 'PAST' ? C.manage.statePast : C.manage.stateBooked}
              </p>
            </div>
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
                  className={`${PRIMARY} !bg-sr-danger !text-white !ring-0 hover:!bg-sr-danger/90`}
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
