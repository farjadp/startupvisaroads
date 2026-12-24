'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrOwnBooking.tsx
// Our own booking, in the desk's white pane (spec 19-1 phase 2): questions →
// time → details → review → boarding pass, with a step rail. When the slots
// cannot be read or the server says booking is off, the `fallback` node
// (SrBookingUnavailable: Telegram and WhatsApp) takes its place. Never a
// dead end.
//
// Focus rules (design QA on 08, applied to every step change): nothing is
// focused on load; after a user action that changes the step, focus goes to
// the new step's h2; after a tap on a question, to the next question; on a
// failed submit, to the error summary; buttons that wait stay mounted and
// aria-disabled.
// Analytics: step numbers and outcomes only (lib/analytics.ts).
// ============================================================================
import { BellRing } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { Attendee } from '@/lib/booking/attendance';
import { trackBooking } from '@/lib/analytics';
import { STEP_COUNT, flowReducer, initialFlow, keepKeyAfter, reachableStep, searchWithStep, stepFromSearch, prefillFromQuery, routeFromHref, firstOpenQuestion, type Audience, type Step, type Question } from '@/lib/booking/flow';
import { recall, isFresh } from '@/lib/fa/quiz-memory';
import { isValidZone } from '@/lib/booking/time';
import type { Interval, Slot } from '@/lib/booking/slots';
import type { CancelOutcome, CreateResult, ManageView } from '@/lib/booking/service';
import { normaliseTelegram, type ErrorCode } from '@/lib/booking/schema';
import SrStepRail from '../../SrStepRail';
import SrIntakeStep, { type IntakeOptions } from './SrIntakeStep';
import SrTimeStep, { type SlotsState } from './SrTimeStep';
import SrDetailsStep from './SrDetailsStep';
import SrReviewStep from './SrReviewStep';
import SrBookingConfirmed, { type Confirmed } from './SrBookingConfirmed';
import SrManageBooking from './SrManageBooking';
import { GOLD, QUIET, STEP_H2, STEP_LEAD } from './ui';
import { useBookingCopy } from './copy';
import type { BookingLocale } from '@/lib/booking/schema';

type TrackExtra = { step?: number; reason?: 'taken' | 'failed' | 'slots' | 'off' | 'rate' | 'exists' | 'closed' | 'pending' };
const trackerFor = (locale: BookingLocale) => (event: Parameters<typeof trackBooking>[0], extra: TrackExtra = {}) => trackBooking(event, { locale, placement: 'own', ...extra });

function newKey(): string {
  const b = new Uint8Array(18);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(36).padStart(2, '0')).join('').slice(0, 32);
}

function deviceZone(fallback: string): string {
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return isValidZone(z) ? z : fallback;
  } catch {
    return fallback;
  }
}

/** Smooth scrolling only when the reader has not asked for reduced motion. */
const scrollBehavior = (): ScrollBehavior => (window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

export default function SrOwnBooking({
  options,
  businessZone,
  retentionMonths,
  privacyHref,
  telegramUrl,
  fallback,
  create,
  view,
  cancel,
  crew,
}: {
  options: IntakeOptions;
  businessZone: string;
  retentionMonths: number;
  privacyHref: string;
  telegramUrl: string;
  /** SrBookingUnavailable (Telegram, WhatsApp): shown when our calendar cannot be used. */
  fallback: React.ReactNode;
  create: (payload: unknown) => Promise<CreateResult>;
  view: (token: string) => Promise<ManageView>;
  cancel: (token: string) => Promise<CancelOutcome>;
  /** Team for «who attends» under the chosen time (lib/booking/attendance.ts). */
  crew?: Attendee[];
}) {
  const copy = useBookingCopy();
  const C = copy.flow;
  const TITLES = [C.intake.title, C.time.title, C.details.title, C.review.title] as const;
  const LEADS = [C.intake.lead, C.time.lead, C.details.lead, C.review.lead] as const;
  const track = useMemo(() => trackerFor(copy.locale), [copy.locale]);
  const zoneName = (tz: string) => copy.zoneNames[tz] ?? tz.replace(/_/g, ' ');
  const [s, dispatch] = useReducer(flowReducer, undefined, () => initialFlow());
  const [slots, setSlots] = useState<SlotsState>({ status: 'loading' });
  const [useFallback, setUseFallback] = useState(false);
  const [closed, setClosed] = useState(false);
  const [remembered, setRemembered] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [problem, setProblem] = useState<null | { kind: 'taken' | 'failed' | 'rate' | 'invalid' | 'exists' | 'pending' }>(null);
  const [serverErrors, setServerErrors] = useState<Partial<Record<string, ErrorCode>> | null>(null);
  const [booked, setBooked] = useState<Confirmed | null>(null);
  const [manage, setManage] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const [focusQ, setFocusQ] = useState(0);
  // A zone the reader picked by hand is never second-guessed by the phone-country hint.
  const [zonePicked, setZonePicked] = useState(false);
  const idem = useRef<string>('');
  const heading = useRef<HTMLHeadingElement>(null);
  const doneHeading = useRef<HTMLHeadingElement>(null);
  const takenRef = useRef<HTMLParagraphElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const userMoved = useRef(false);

  // ── mount: zone, prefill, manage link ─────────────────────────────────────
  useEffect(() => {
    dispatch({ type: 'zone', tz: deviceZone(copy.fallbackZone) });
    const q = new URLSearchParams(window.location.search);
    const pre = prefillFromQuery(q);
    // The remembered quiz result carries a Persian title: only the Persian page greets with it.
    const rec = copy.rememberQuiz ? recall() : null;
    if (rec && isFresh(rec)) {
      const r = routeFromHref(rec.href);
      if (r && !pre.route) pre.route = r;
      if (r || pre.stage || pre.horizon) setRemembered(rec.title);
    }
    // `?for=business` (the partners page) opens the B2B door before any answer lands.
    if (pre.audience) dispatch({ type: 'audience', value: pre.audience });
    if (pre.route || pre.stage || pre.horizon) {
      for (const k of ['route', 'stage', 'horizon'] as const) if (pre[k]) dispatch({ type: 'answer', key: k, value: pre[k] as string });
      if (pre.route && pre.stage && pre.horizon) {
        dispatch({ type: 'question', q: 3 });
        dispatch({ type: 'next' });
      }
    }
    const readHash = () => {
      const m = /[#&]manage=([A-Za-z0-9_.-]+)/.exec(window.location.hash);
      if (m) {
        setManage(m[1]);
        requestAnimationFrame(() => panel.current?.scrollIntoView({ block: 'start', behavior: scrollBehavior() }));
      }
    };
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
    // Mount only (the copy never changes on a page).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── slots ─────────────────────────────────────────────────────────────────
  const loadSlots = useCallback(async () => {
    setSlots({ status: 'loading' });
    try {
      const res = await fetch('/api/booking/slots', { cache: 'no-store' });
      if (res.status === 404) {
        setUseFallback(true);
        track('booking_fallback', { reason: 'off' });
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as { slots: Slot[]; open?: Interval[]; closed?: boolean };
      if (data.closed) {
        setClosed(true);
        track('booking_fallback', { reason: 'closed' });
        return;
      }
      setSlots({ status: 'ready', slots: Array.isArray(data.slots) ? data.slots : [], open: Array.isArray(data.open) ? data.open : undefined });
    } catch {
      setSlots({ status: 'error' });
      track('booking_fallback', { reason: 'slots' });
    }
  }, [track]);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  // ── history: ?step= in the URL, Browser Back walks the steps (spec §5.6) ──
  const stateRef = useRef(s);
  stateRef.current = s;
  const fromPop = useRef(false);
  const synced = useRef(false);
  useEffect(() => {
    const onPop = () => {
      const want = reachableStep(stateRef.current, stepFromSearch(window.location.search));
      if (want === stateRef.current.step) return;
      fromPop.current = true;
      userMoved.current = true;
      setProblem(null);
      dispatch({ type: 'go', step: want });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useEffect(() => {
    // The manage link (#manage=…) is read after the first render: never stamp a step on it.
    if (s.view !== 'flow' || manage || window.location.hash.startsWith('#manage=')) return;
    const url = window.location.pathname + searchWithStep(window.location.search, s.step) + window.location.hash;
    if (fromPop.current) {
      fromPop.current = false;
      return;
    }
    if (!synced.current || stepFromSearch(window.location.search) === s.step) {
      // First render (a deep link to a step not reached lands on the furthest reached), or nothing changed.
      synced.current = true;
      history.replaceState(history.state, '', url);
      return;
    }
    history.pushState(history.state, '', url);
  }, [s.step, s.view, manage]);

  // ── a confirmed or managed booking takes the whole desk (re-gate blocker) ──
  // The page reads <html data-own-booking="done">: the desk drops to one column (the
  // aside moves below) and the static «after booking» ticket hides.
  const wide = Boolean((s.view === 'done' && booked) || manage);
  useEffect(() => {
    const root = document.documentElement;
    if (wide) root.dataset.ownBooking = 'done';
    else delete root.dataset.ownBooking;
    return () => {
      delete root.dataset.ownBooking;
    };
  }, [wide]);

  // ── focus the fallback when the reader's own action opened it (not on page load) ──
  const openFallback = () => {
    userMoved.current = true;
    setUseFallback(true);
  };
  useEffect(() => {
    if (useFallback && userMoved.current) requestAnimationFrame(() => fallbackRef.current?.focus());
  }, [useFallback]);

  // ── focus after user-driven step changes ──────────────────────────────────
  useEffect(() => {
    if (!userMoved.current) return;
    requestAnimationFrame(() => {
      // Bring the top of the panel (the rail) back into view when it scrolled away, then focus the heading in place.
      const top = panel.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) panel.current?.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
      (s.view === 'done' ? doneHeading.current : heading.current)?.focus({ preventScroll: true });
    });
  }, [s.step, s.view]);

  const go = (step: Step) => {
    userMoved.current = true;
    setProblem(null);
    dispatch({ type: 'go', step });
    if (step === 0) dispatch({ type: 'question', q: firstOpenQuestion(s.answers) });
  };
  const next = () => {
    userMoved.current = true;
    setProblem(null);
    dispatch({ type: 'next' });
    track('booking_step', { step: s.step + 2 });
  };

  const answer = (key: 'route' | 'stage' | 'horizon', value: string) => {
    dispatch({ type: 'answer', key, value });
    setFocusQ((n) => n + 1);
  };
  const audience = (a: Audience) => dispatch({ type: 'audience', value: a });
  const question = (q: Question) => {
    dispatch({ type: 'question', q });
    setFocusQ((n) => n + 1);
  };

  // ── confirm ───────────────────────────────────────────────────────────────
  const confirm = async () => {
    if (submitting || !s.start || !s.tz) return;
    if (!idem.current) idem.current = newKey();
    setSubmitting(true);
    setProblem(null);
    setServerErrors(null);
    let r: CreateResult;
    let threw = false;
    try {
      r = await create({
        intake: { route: s.answers.route, stage: s.answers.stage, horizon: s.answers.horizon, note: s.answers.note },
        details: s.details,
        start: s.start,
        tz: s.tz,
        idempotencyKey: idem.current,
        locale: copy.locale,
        website: honeypot,
      });
    } catch {
      threw = true;
      r = { ok: false, code: 'failed' };
    }
    setSubmitting(false);
    if (!r.ok && !keepKeyAfter(threw ? 'threw' : r.code)) idem.current = '';
    userMoved.current = true;
    if (r.ok) {
      setBooked({ ref: r.booking.ref, start: r.booking.start, end: r.booking.end, tz: r.booking.tz, manageUrl: r.booking.manageUrl, telegramUrl: r.booking.telegramUrl });
      dispatch({ type: 'done' });
      track('booking_confirmed');
      return;
    }
    if (r.code === 'off') {
      setUseFallback(true);
      track('booking_fallback', { reason: 'off' });
      return;
    }
    if (r.code === 'taken') {
      idem.current = '';
      setProblem({ kind: 'taken' });
      dispatch({ type: 'taken' });
      track('booking_failed', { reason: 'taken' });
      void loadSlots();
      requestAnimationFrame(() => takenRef.current?.focus());
      return;
    }
    if (r.code === 'invalid') {
      const f = r.fields;
      setServerErrors(f);
      setProblem({ kind: 'invalid' });
      const step: Step = f.route || f.stage || f.horizon || f.note ? 0 : f.start || f.tz ? 1 : 2;
      if (step === 1) idem.current = '';
      dispatch({ type: 'go', step });
      return;
    }
    if (r.code === 'closed') {
      setClosed(true);
      track('booking_fallback', { reason: 'closed' });
      return;
    }
    if (r.code === 'pending') {
      // Keep the key: a second click asks the calendar about the same request, never a second event.
      setProblem({ kind: 'pending' });
      track('booking_failed', { reason: 'pending' });
      return;
    }
    if (r.code === 'exists') {
      idem.current = '';
      setProblem({ kind: 'exists' });
      track('booking_failed', { reason: 'exists' });
      return;
    }
    // failed / rate: stay on review. The key was kept only if the request threw (see keepKeyAfter).
    setProblem({ kind: r.code === 'rate' ? 'rate' : 'failed' });
    track('booking_failed', { reason: r.code === 'rate' ? 'rate' : 'failed' });
  };

  const restart = () => {
    userMoved.current = true;
    idem.current = '';
    setBooked(null);
    setProblem(null);
    setServerErrors(null);
    setManage(null);
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search);
    dispatch({ type: 'restart' });
    void loadSlots();
    requestAnimationFrame(() => heading.current?.focus());
  };

  if (useFallback) {
    return (
      <div ref={fallbackRef} tabIndex={-1} role="status" aria-label={C.unavailable.title} className="flex h-full flex-col focus:outline-none">
        {fallback}
      </div>
    );
  }

  if (closed && !manage) {
    return (
      <div className="flex h-full flex-col items-start gap-4 px-[18px] py-8 sm:px-7 lg:px-9">
        <h2 className={STEP_H2}>{C.closed.title}</h2>
        <p role="status" className={STEP_LEAD}>
          {C.closed.lead}
        </p>
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={GOLD}>
          {C.closed.telegram}
        </a>
      </div>
    );
  }

  const tz = s.tz ?? businessZone;
  const labelOf = (list: { value: string; label: string }[], v?: string) => list.find((o) => o.value === v)?.label ?? C.review.none;

  const problemBox =
    problem && problem.kind !== 'taken' && problem.kind !== 'invalid' ? (
      <div role="alert" className="flex flex-col items-start gap-2 rounded-sr-card border-s-[3.5px] border-sr-danger bg-sr-danger/[0.05] px-4 py-3">
        <p className="text-[14.5px] font-black text-sr-danger">{problem.kind === 'exists' ? C.review.existsTitle : problem.kind === 'pending' ? C.review.pendingTitle : C.review.failedTitle}</p>
        <p className="text-[13.5px] leading-[1.8] text-sr-mulberry-ink">{problem.kind === 'exists' ? C.review.exists : problem.kind === 'pending' ? C.review.pending : problem.kind === 'rate' ? C.review.rate : C.review.failed}</p>
        <div className="flex flex-wrap gap-4">
          {problem.kind === 'exists' || problem.kind === 'pending' ? null : (
            <button type="button" onClick={openFallback} className={QUIET}>
              {C.time.useGoogle}
            </button>
          )}
          <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={QUIET}>
            {copy.telegram}
          </a>
        </div>
      </div>
    ) : null;

  const takenBox =
    problem?.kind === 'taken' ? (
      <p ref={takenRef} tabIndex={-1} role="alert" className="rounded-sr-card border-s-[3.5px] border-sr-danger bg-sr-danger/[0.05] px-4 py-3 text-[14px] font-bold leading-[1.8] text-sr-danger focus:outline-none">
        {C.review.taken}
      </p>
    ) : null;

  const invalidBox =
    problem?.kind === 'invalid' && s.step !== 2 ? (
      <p role="alert" className="text-[13.5px] font-bold text-sr-danger">
        {C.review.invalid}
      </p>
    ) : null;

  return (
    <div ref={panel} className="flex h-full scroll-mt-24 flex-col gap-6 px-[18px] py-6 sm:px-7 lg:px-9 lg:py-8">
      {manage ? (
        <SrManageBooking token={manage} tz={tz} zoneNameOf={zoneName} view={view} cancel={cancel} telegramUrl={telegramUrl} onRebook={restart} onCancelled={() => track('booking_cancelled')} />
      ) : (
        <div className={wide ? 'flex flex-col' : 'grid gap-6 xl:grid-cols-[230px_minmax(0,1fr)] xl:items-start xl:gap-8'}>
          {/* Once booked the rail has done its job: the pass takes the full width. */}
          {!wide && (
            <div className="flex flex-col gap-3">
            <SrStepRail
              label={C.railLabel}
              steps={C.steps}
              short={C.stepShort}
              current={s.step}
              maxVisited={s.maxVisited}
              onJump={(i) => go(i as Step)}
              lockedHint={C.railLocked}
              doneLabel={C.stepDone}
              stepN={C.stepN}
              {...(copy.dir === 'ltr' ? { digits: copy.stepDigits, ltr: true } : {})}
            />
            {s.view === 'flow' && s.step < 3 && (
              <p className="flex items-start gap-2 rounded-sr-card border-s-[3.5px] border-sr-saffron bg-sr-blush-tint px-3 py-2.5 text-[12.5px] font-bold leading-[1.8] text-sr-mulberry">
                <BellRing aria-hidden="true" className="mt-1 size-3.5 shrink-0 text-sr-gold-ink" />
                {C.confirmReminder}
              </p>
            )}
            </div>
          )}

          {s.view === 'done' && booked ? (
            <SrBookingConfirmed ref={doneHeading} booking={booked} zoneName={zoneName(booked.tz)} businessZone={businessZone} telegramUrl={telegramUrl} telegramHandle={normaliseTelegram(s.details.telegram) || undefined} />
          ) : (
            <section aria-labelledby="booking-step-title" className="flex flex-col gap-5">
              {s.step > 0 && (
                <button type="button" onClick={() => go((s.step - 1) as Step)} className={`${QUIET} self-start text-[13.5px]`}>
                  <span aria-hidden="true">{copy.arrowBack}</span>
                  {C.prevStep}
                </button>
              )}
              <div key={s.step} className={copy.dir === 'rtl' ? 'motion-safe:animate-sr-from-x [--sr-from:-16px]' : 'motion-safe:animate-sr-from-x [--sr-from:16px]'}>
                <p className="mb-1 text-[12.5px] font-extrabold text-sr-gold-ink">{C.stepOf(s.step + 1, STEP_COUNT)}</p>
                <h2 id="booking-step-title" ref={heading} tabIndex={-1} className={STEP_H2}>
                  {TITLES[s.step]}
                </h2>
                <p className={STEP_LEAD}>{LEADS[s.step]}</p>
              </div>
              {invalidBox}

              {s.step === 0 && (
                <SrIntakeStep
                  answers={s.answers}
                  question={s.question}
                  prefilled={s.prefilled}
                  remembered={remembered}
                  options={options}
                  onAnswer={answer}
                  onAudience={audience}
                  onQuestion={question}
                  onNote={(v) => dispatch({ type: 'note', value: v })}
                  onNext={next}
                  focusQuestion={focusQ}
                />
              )}
              {s.step === 1 && (
                <SrTimeStep
                  state={slots}
                  tz={tz}
                  day={s.day}
                  start={s.start}
                  takenNotice={takenBox}
                  onZone={(z) => {
                    setZonePicked(true);
                    dispatch({ type: 'zone', tz: z });
                  }}
                  onDay={(d) => dispatch({ type: 'day', day: d })}
                  onSlot={(iso) => {
                    setProblem(null);
                    dispatch({ type: 'slot', start: iso });
                  }}
                  onNext={next}
                  onRetry={() => void loadSlots()}
                  onFallback={openFallback}
                  telegramUrl={telegramUrl}
                  businessZone={businessZone}
                  crew={crew}
                />
              )}
              {s.step === 2 && (
                <SrDetailsStep
                  details={s.details}
                  serverErrors={serverErrors}
                  privacyHref={privacyHref}
                  retentionMonths={retentionMonths}
                  honeypot={honeypot}
                  onChange={(patch) => {
                    setServerErrors(null);
                    dispatch({ type: 'details', patch });
                  }}
                  onHoneypot={setHoneypot}
                  onNext={next}
                />
              )}
              {s.step === 3 && s.start && (
                <SrReviewStep
                  answers={s.answers}
                  labels={
                    s.answers.audience === 'business'
                      ? { route: labelOf(options.route, s.answers.route), stage: labelOf(options.b2bStage, s.answers.stage), horizon: labelOf(options.b2bTopic, s.answers.horizon) }
                      : { route: labelOf(options.route, s.answers.route), stage: labelOf(options.stage, s.answers.stage), horizon: labelOf(options.horizon, s.answers.horizon) }
                  }
                  details={s.details}
                  start={s.start}
                  end={(slots.status === 'ready' && slots.slots.find((x) => x.start === s.start)?.end) || new Date(Date.parse(s.start) + 60 * 60_000).toISOString()}
                  tz={tz}
                  zoneName={zoneName(tz)}
                  zoneNameOf={zoneName}
                  zonePicked={zonePicked}
                  onZone={(z) => {
                    setZonePicked(true);
                    dispatch({ type: 'zone', tz: z });
                  }}
                  businessZone={businessZone}
                  submitting={submitting}
                  problem={problemBox}
                  onEdit={(step) => go(step)}
                  onConfirm={() => void confirm()}
                />
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
