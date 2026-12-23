'use client';
// ============================================================================
// Component: components/silk-road/idea/SrIdeaBooking.tsx
// The idea-assessment session's booking: the idea → contact details → time →
// review → the pass. The times stay closed until the first two steps are
// complete. Steps two to five are the general booking's own components
// (components/silk-road/booking/own), with this session's words from
// IdeaBookingCopyProvider; the server checks every answer again.
// The idea answers are kept in this tab (sessionStorage) so a reload loses
// nothing; contact details are not stored.
// ============================================================================
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { trackBooking } from '@/lib/analytics';
import { emptyDetails, keepKeyAfter, type DetailsDraft } from '@/lib/booking/flow';
import { IDEA_PLANS, ideaErrors, normaliseTelegram, type ErrorCode, type IdeaDraft } from '@/lib/booking/schema';
import type { CancelOutcome, CreateResult, ManageView } from '@/lib/booking/service';
import type { CodeAnswer } from '@/app/[locale]/(public)/book-meeting/actions';
import { discountFa, fitsPlan, fullPriceFa, normaliseCode, priceFa, priceWith, type CodeTerms } from '@/lib/idea/codes';
import type { Slot } from '@/lib/booking/slots';
import { isValidZone } from '@/lib/booking/time';
import { ideaBooking } from '@/content/fa/idea-booking';
import SrField from '../SrField';
import SrStepRail from '../SrStepRail';
import SrBookingConfirmed, { type Confirmed } from '../booking/own/SrBookingConfirmed';
import SrDetailsStep from '../booking/own/SrDetailsStep';
import SrManageBooking from '../booking/own/SrManageBooking';
import SrReviewStep from '../booking/own/SrReviewStep';
import SrTimeStep, { type SlotsState } from '../booking/own/SrTimeStep';
import { IdeaBookingCopyProvider, useBookingCopy } from '../booking/own/copy';
import { GOLD, PRIMARY, QUIET, RING, STEP_H2, STEP_LEAD } from '../booking/own/ui';

type Step = 0 | 1 | 2 | 3;
type Errors = Partial<Record<keyof IdeaDraft, ErrorCode | 'codeFailed'>>;
/** A code the server accepted, for the text it was checked with. */
type Applied = { code: string; terms: CodeTerms; personal: boolean; moved: boolean };
type Props = {
  businessZone: string;
  retentionMonths: number;
  privacyHref: string;
  telegramUrl: string;
  fallback: React.ReactNode;
  create: (payload: unknown) => Promise<CreateResult>;
  checkCode: (code: string, email?: string) => Promise<CodeAnswer>;
  view: (token: string) => Promise<ManageView>;
  cancel: (token: string) => Promise<CancelOutcome>;
};

const EMPTY: IdeaDraft = { stage: '', name: '', summary: '', country: '', team: '', link: '', plan: '', code: '' };
const STORE = 'vr-idea-booking';
const FIELDS: (keyof IdeaDraft)[] = ['stage', 'name', 'summary', 'link', 'country', 'team', 'plan', 'code'];
const T = ideaBooking.idea;

const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(18)), (x) => x.toString(36).padStart(2, '0')).join('').slice(0, 32);
const track = (event: Parameters<typeof trackBooking>[0], extra: { step?: number; reason?: 'taken' | 'failed' | 'slots' | 'off' | 'rate' | 'exists' | 'closed' | 'pending' } = {}) => trackBooking(event, { locale: 'fa', placement: 'own', ...extra });
/** Kept in this tab, so a reload loses nothing. */
const keep = (d: IdeaDraft) => {
  try {
    sessionStorage.setItem(STORE, JSON.stringify(d));
  } catch {
    /* Not kept: the form still works. */
  }
  return d;
};
const labelOf = (list: readonly { value: string; label: string }[], v: string) => list.find((o) => o.value === v)?.label ?? '';

function Choices({ field, label, hint, options, value, error, onPick }: { field: string; label: string; hint?: string; options: readonly { value: string; label: string; detail?: string }[]; value: string; error?: string; onPick: (v: string) => void }) {
  const note = [hint && `idea-${field}-hint`, error && `idea-${field}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0" aria-describedby={note}>
      <legend className="text-[15px] font-extrabold text-sr-mulberry">{label}</legend>
      {hint && (
        <p id={`idea-${field}-hint`} className="mt-0.5 text-[13px] leading-[1.8] text-sr-ink-muted">
          {hint}
        </p>
      )}
      <div className="mt-2.5 flex flex-wrap gap-2">
        {options.map((o, i) => (
          <label
            key={o.value}
            className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-[1.5px] px-4 py-1.5 text-[14.5px] font-bold transition-colors duration-150 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-sr-mulberry motion-reduce:transition-none ${
              value === o.value ? 'border-sr-mulberry bg-sr-mulberry text-white' : `${error ? 'border-sr-danger' : 'border-sr-control-edge'} bg-white text-sr-mulberry hover:border-sr-mulberry`
            }`}
          >
            <input id={i === 0 ? `idea-${field}` : undefined} type="radio" name={`idea-${field}`} value={o.value} checked={value === o.value} onChange={() => onPick(o.value)} className="sr-only" />
            {o.label}
            {o.detail && <span className={`text-[13px] font-bold ${value === o.value ? 'text-sr-saffron-soft' : 'text-sr-gold-ink'}`}>{o.detail}</span>}
          </label>
        ))}
      </div>
      {error && (
        <p id={`idea-${field}-error`} className="mt-1.5 text-[13px] font-bold text-sr-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

type IdeaStepProps = {
  idea: IdeaDraft;
  server: Errors | null;
  applied: Applied | null;
  checking: boolean;
  onChange: (patch: Partial<IdeaDraft>) => void;
  /** Ask the server about the code; true when it holds. */
  onCode: () => Promise<boolean>;
  onNext: () => void;
};

function IdeaStep({ idea, server, applied, checking, onChange, onCode, onNext }: IdeaStepProps) {
  const [tried, setTried] = useState(Boolean(server && Object.keys(server).length));
  const summary = useRef<HTMLDivElement>(null);
  const plan = labelOf(T.plan.options, idea.plan);
  const fits = applied && fitsPlan(applied.terms, idea.plan);
  // A code speaks for itself as soon as it is checked; the other fields wait for «next».
  const codeError = server?.code ?? (applied && idea.plan && !fits ? 'codePlan' : undefined);
  const errors: Errors = { ...(tried ? { ...server, ...ideaErrors(idea) } : {}), ...(codeError ? { code: codeError } : {}) };
  const list = tried ? FIELDS.filter((k) => errors[k]) : [];
  const err = (k: keyof IdeaDraft) => (errors[k] ? (T.errors[errors[k] as string] ?? T.errorsTitle) : undefined);
  const need = idea.stage !== 'none';
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (checking) return;
    const bad = Object.keys(ideaErrors(idea)).length > 0 || (applied && !fits);
    if (bad || (idea.code.trim() && !applied && !(await onCode()))) {
      setTried(true);
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    onNext();
  };
  return (
    <form noValidate onSubmit={(e) => void submit(e)} className="flex flex-col gap-7">
      {list.length > 0 && (
        <div ref={summary} tabIndex={-1} role="alert" className="rounded-sr-card bg-sr-danger/[0.06] px-4 py-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-sr-mulberry">
          <p className="text-[14.5px] font-black text-sr-danger">{T.errorsTitle}</p>
          <ul className="mt-1.5 flex list-disc flex-col gap-1 ps-5 text-[13.5px] leading-[1.8]">
            {list.map((k) => (
              <li key={k}>
                <a href={`#idea-${k}`} onClick={(e) => { e.preventDefault(); document.getElementById(`idea-${k}`)?.focus(); }} className={`rounded-sm underline underline-offset-4 ${RING}`}>
                  {err(k)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Choices field="stage" label={T.stage.label} options={T.stage.options} value={idea.stage} error={err('stage')} onPick={(v) => onChange({ stage: v })} />
      {need && (
        <div className="grid gap-5 md:grid-cols-2">
          <SrField id="idea-name" label={T.name.label} value={idea.name} maxLength={80} autoComplete="off" onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ name: e.target.value })} error={err('name')} />
          <SrField id="idea-link" label={`${T.link.label} (${T.optional})`} hint={T.link.hint} value={idea.link} maxLength={200} dir="ltr" inputMode="url" autoComplete="url" onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ link: e.target.value })} error={err('link')} />
          <div className="md:col-span-2">
            <SrField as="textarea" id="idea-summary" label={T.summary.label} hint={T.summary.hint} rows={4} maxLength={600} value={idea.summary} onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onChange({ summary: e.target.value })} error={err('summary')} />
          </div>
        </div>
      )}
      <Choices field="country" label={T.country.label} options={T.country.options} value={idea.country} error={err('country')} onPick={(v) => onChange({ country: v })} />
      <Choices field="team" label={T.team.label} hint={T.team.hint} options={T.team.options} value={idea.team} error={err('team')} onPick={(v) => onChange({ team: v })} />
      <Choices field="plan" label={T.plan.label} hint={T.plan.hint} options={T.plan.options} value={idea.plan} error={err('plan')} onPick={(v) => onChange({ plan: v })} />
      <div>
        <div className="flex max-w-[460px] items-start gap-2">
          <div className="min-w-0 flex-1">
            <SrField
              id="idea-code"
              label={`${T.code.label} (${T.optional})`}
              hint={T.code.hint}
              value={idea.code}
              maxLength={40}
              dir="ltr"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => onChange({ code: e.target.value })}
              onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                if (e.key !== 'Enter' || !idea.code.trim() || applied) return;
                e.preventDefault();
                void onCode();
              }}
              error={err('code')}
            />
          </div>
          <button type="button" disabled={checking || !idea.code.trim() || Boolean(applied)} onClick={() => void onCode()} className={`mt-[27px] min-h-12 shrink-0 rounded-full border-[1.5px] border-sr-mulberry px-5 text-[14.5px] font-black text-sr-mulberry hover:bg-sr-blush-tint disabled:border-sr-line-light disabled:text-sr-ink-muted ${RING}`}>
            {checking ? T.code.checking : T.code.apply}
          </button>
        </div>
        <p role="status" className="mt-2 text-[14.5px] font-extrabold leading-[1.8] text-sr-mulberry">
          {applied && !idea.plan && T.code.pick(discountFa(applied.terms))}
          {applied && fits && T.code.done(discountFa(applied.terms), plan, fullPriceFa(idea.plan), priceFa(priceWith(applied.terms, idea.plan)))}
          {applied && fits && applied.moved && <span className="block text-[13.5px] font-bold">{T.code.moved(plan)}</span>}
          {applied && fits && applied.personal && <span className="block text-[13.5px] font-bold text-sr-ink-muted">{T.code.personal}</span>}
        </p>
      </div>
      <div className="border-t border-sr-line-light pt-4">
        <button type="submit" disabled={checking} className={PRIMARY}>
          {T.next}
          <span aria-hidden="true">←</span>
        </button>
      </div>
    </form>
  );
}

function Flow({ businessZone, retentionMonths, privacyHref, telegramUrl, fallback, create, checkCode, view, cancel }: Props) {
  const copy = useBookingCopy();
  const C = copy.flow;
  const [step, setStep] = useState<Step>(0);
  const [reached, setReached] = useState<Step>(0);
  const [idea, setIdea] = useState<IdeaDraft>(EMPTY);
  const [applied, setApplied] = useState<Applied | null>(null);
  const [checking, setChecking] = useState(false);
  const [details, setDetails] = useState<DetailsDraft>(emptyDetails);
  const [honeypot, setHoneypot] = useState('');
  const [tz, setTz] = useState(copy.fallbackZone);
  const [zonePicked, setZonePicked] = useState(false);
  const [day, setDay] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const [slots, setSlots] = useState<SlotsState>({ status: 'loading' });
  const [mode, setMode] = useState<'flow' | 'fallback' | 'closed'>('flow');
  const [server, setServer] = useState<Partial<Record<string, ErrorCode | 'codeFailed'>> | null>(null);
  const [problem, setProblem] = useState<null | 'taken' | 'failed' | 'rate' | 'exists' | 'pending' | 'invalid'>(null);
  const [sending, setSending] = useState(false);
  const [booked, setBooked] = useState<Confirmed | null>(null);
  const [manage, setManage] = useState<string | null>(null);
  const key = useRef('');
  const moved = useRef(false);
  const panel = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const zoneName = (z: string) => copy.zoneNames[z] ?? z.replace(/_/g, ' ');

  useEffect(() => {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (isValidZone(z)) setTz(z);
    let saved: Partial<IdeaDraft> = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(STORE) ?? '{}');
    } catch {
      /* A blocked or damaged store: start empty. */
    }
    const query = new URLSearchParams(window.location.search);
    const plan = query.get('plan');
    const code = normaliseCode((query.get('code') ?? '').slice(0, 40));
    const first: IdeaDraft = { ...EMPTY, ...saved, ...(IDEA_PLANS.some((p) => p === plan) ? { plan: plan as string } : {}), ...(code ? { code } : {}) };
    setIdea(first);
    // A campaign link (or this tab before a reload) brings its code: say at once what it gives.
    if (first.code.trim()) void askCode(normaliseCode(first.code), first.plan);
    const readHash = () => setManage(/[#&]manage=([A-Za-z0-9_.-]+)/.exec(window.location.hash)?.[1] ?? null);
    readHash();
    window.addEventListener('hashchange', readHash);
    return () => window.removeEventListener('hashchange', readHash);
  }, []);

  // The latest text asked about: an answer for an older one is dropped.
  const asked = useRef('');
  async function askCode(code: string, plan: string): Promise<boolean> {
    asked.current = code;
    setChecking(true);
    const r = await checkCode(code).catch(() => ({ ok: false, error: 'codeFailed' }) as const);
    if (asked.current !== code) return false;
    setChecking(false);
    if (!r.ok) {
      setApplied(null);
      setServer({ code: r.error });
      return false;
    }
    setServer(null);
    // The code belongs to one package: choose it for them, and say so when they had chosen another.
    const other = r.terms.plan !== 'any' && plan !== r.terms.plan;
    setApplied({ code, terms: r.terms, personal: r.personal, moved: other && plan !== '' });
    if (other) setIdea((d) => keep({ ...d, plan: r.terms.plan }));
    return !other && fitsPlan(r.terms, plan);
  }

  const editIdea = (patch: Partial<IdeaDraft>) => {
    const next = { ...idea, ...patch };
    setIdea(keep(next));
    setServer(null);
    if (patch.code !== undefined) {
      asked.current = '';
      setChecking(false);
      setApplied(null);
    }
  };

  const loadSlots = useCallback(async () => {
    setSlots({ status: 'loading' });
    try {
      const res = await fetch('/api/booking/slots?kind=idea', { cache: 'no-store' });
      if (res.status === 404) return setMode('fallback');
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      if (data.closed) return setMode('closed');
      setSlots({ status: 'ready', slots: data.slots as Slot[], open: data.open });
    } catch {
      setSlots({ status: 'error' });
      track('booking_fallback', { reason: 'slots' });
    }
  }, []);
  // The times are read when the reader gets to them, so they are fresh.
  useEffect(() => {
    if (step === 2) void loadSlots();
  }, [step, loadSlots]);

  const wide = Boolean(booked || manage);
  useEffect(() => {
    const root = document.documentElement;
    if (wide) root.dataset.ownBooking = 'done';
    return () => {
      delete root.dataset.ownBooking;
    };
  }, [wide]);

  useEffect(() => {
    if (!moved.current) return;
    requestAnimationFrame(() => {
      if ((panel.current?.getBoundingClientRect().top ?? 0) < 0) panel.current?.scrollIntoView({ block: 'start' });
      heading.current?.focus({ preventScroll: true });
    });
  }, [step, booked, mode]);
  useEffect(() => {
    if (problem) alertRef.current?.focus();
  }, [problem]);

  // An answer changed on the way back must still be complete before a later step opens.
  const go = (to: Step) => {
    moved.current = true;
    setProblem(null);
    const codeOk = !idea.code.trim() || (applied !== null && fitsPlan(applied.terms, idea.plan)) || step === 0;
    const target = to > 0 && (Object.keys(ideaErrors(idea)).length || !codeOk) ? 0 : to;
    setStep(target);
    setReached((r) => (target > r ? target : r));
    if (target > step) track('booking_step', { step: target + 1 });
  };

  const confirm = async () => {
    if (sending || !start) return;
    if (!key.current) key.current = newKey();
    setSending(true);
    setProblem(null);
    let r: CreateResult;
    let threw = false;
    try {
      r = await create({ idea, details, start, tz, idempotencyKey: key.current, website: honeypot });
    } catch {
      threw = true;
      r = { ok: false, code: 'failed' };
    }
    setSending(false);
    moved.current = true;
    if (r.ok) {
      setBooked(r.booking);
      try {
        sessionStorage.removeItem(STORE);
      } catch {
        /* Nothing was kept. */
      }
      track('booking_confirmed');
      return;
    }
    if (!keepKeyAfter(threw ? 'threw' : r.code)) key.current = '';
    if (r.code === 'off') return setMode('fallback');
    if (r.code === 'closed') return setMode('closed');
    if (r.code === 'invalid') {
      setServer(r.fields);
      if (r.fields.code) setApplied(null);
      const f = Object.keys(r.fields);
      setStep(f.some((k) => k in EMPTY && k !== 'name') || r.fields.name === 'ideaName' ? 0 : f.includes('start') || f.includes('tz') ? 2 : 1);
      setProblem('invalid');
      return;
    }
    track('booking_failed', { reason: r.code });
    if (r.code === 'taken') {
      setStart(null);
      setStep(2);
    }
    setProblem(r.code);
  };

  const restart = () => {
    moved.current = true;
    key.current = '';
    setBooked(null);
    setManage(null);
    setProblem(null);
    setStart(null);
    setApplied(null);
    setIdea((d) => ({ ...d, code: '' }));
    setStep(0);
    setReached(0);
    history.replaceState(null, '', window.location.pathname);
  };

  if (mode === 'fallback') return <>{fallback}</>;
  if (mode === 'closed' && !manage)
    return (
      <div className="flex flex-col items-start gap-4 px-5 py-8 sm:px-8">
        <h2 ref={heading} tabIndex={-1} className={STEP_H2}>
          {C.closed.title}
        </h2>
        <p className={STEP_LEAD}>{C.closed.lead}</p>
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={GOLD}>
          {C.closed.telegram}
        </a>
      </div>
    );

  const R = C.review;
  const message =
    problem === 'taken'
      ? { title: R.taken, body: '' }
      : problem === 'invalid'
        ? { title: R.invalid, body: '' }
        : problem === 'exists'
          ? { title: R.existsTitle, body: R.exists }
          : problem === 'pending'
            ? { title: R.pendingTitle, body: R.pending }
            : problem === 'rate'
              ? { title: R.failedTitle, body: R.rate }
              : problem === 'failed'
                ? { title: R.failedTitle, body: R.failed }
                : null;
  const alert = message && (
    <div ref={alertRef} tabIndex={-1} role="alert" className="flex flex-col items-start gap-1 rounded-sr-card bg-sr-danger/[0.06] px-4 py-3 focus:outline-none">
      <p className="text-[14.5px] font-black text-sr-danger">{message.title}</p>
      {message.body && <p className="text-[13.5px] leading-[1.8]">{message.body}</p>}
      {message.body && (
        <a href={telegramUrl} target="_blank" rel="noopener noreferrer" className={QUIET}>
          {copy.telegram}
        </a>
      )}
    </div>
  );
  const TITLES = [T.title, C.details.title, C.time.title, R.title];
  const LEADS = [T.lead, C.details.lead, C.time.lead, R.lead];
  const end = (slots.status === 'ready' && slots.slots.find((x) => x.start === start)?.end) || (start ? new Date(Date.parse(start) + 30 * 60_000).toISOString() : '');

  return (
    <div ref={panel} className="flex scroll-mt-24 flex-col gap-6 px-[18px] py-6 sm:px-7 lg:px-9 lg:py-8">
      {manage ? (
        <SrManageBooking token={manage} tz={tz} zoneNameOf={zoneName} view={view} cancel={cancel} telegramUrl={telegramUrl} onRebook={restart} onCancelled={() => track('booking_cancelled')} />
      ) : booked ? (
        <SrBookingConfirmed ref={heading} booking={booked} zoneName={zoneName(booked.tz)} businessZone={businessZone} telegramUrl={telegramUrl} telegramHandle={normaliseTelegram(details.telegram) || undefined} />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[210px_minmax(0,1fr)] xl:items-start xl:gap-8">
          <SrStepRail label={C.railLabel} steps={C.steps} short={C.stepShort} current={step} maxVisited={reached} onJump={(i) => go(i as Step)} lockedHint={C.railLocked} doneLabel={C.stepDone} stepN={C.stepN} />
          <section aria-labelledby="idea-booking-title" className="flex min-w-0 flex-col gap-5">
            {step > 0 && (
              <button type="button" onClick={() => go((step - 1) as Step)} className={`${QUIET} self-start text-[13.5px]`}>
                <span aria-hidden="true">{copy.arrowBack}</span>
                {C.prevStep}
              </button>
            )}
            <div>
              <h2 id="idea-booking-title" ref={heading} tabIndex={-1} className={STEP_H2}>
                {TITLES[step]}
              </h2>
              <p className={STEP_LEAD}>{LEADS[step]}</p>
            </div>
            {step < 3 && alert}
            {step === 0 && <IdeaStep idea={idea} server={server as Errors | null} applied={applied} checking={checking} onChange={editIdea} onCode={() => askCode(normaliseCode(idea.code), idea.plan)} onNext={() => go(1)} />}
            {step === 1 && (
              <SrDetailsStep
                details={details}
                serverErrors={server as Partial<Record<string, ErrorCode>> | null}
                privacyHref={privacyHref}
                retentionMonths={retentionMonths}
                honeypot={honeypot}
                onChange={(patch) => {
                  setServer(null);
                  setDetails((d) => ({ ...d, ...patch }));
                }}
                onHoneypot={setHoneypot}
                onNext={() => {
                  if (!applied?.personal) return go(2);
                  // A personal code: settle its owner's email before a time is chosen.
                  void checkCode(applied.code, details.email)
                    .catch(() => null)
                    .then((r) => (r && !r.ok && r.error === 'codeEmail' ? setServer({ email: 'codeEmail' }) : go(2)));
                }}
              />
            )}
            {step === 2 && (
              <SrTimeStep
                state={slots}
                tz={tz}
                day={day}
                start={start}
                takenNotice={null}
                onZone={(z) => {
                  setZonePicked(true);
                  setTz(z);
                }}
                onDay={setDay}
                onSlot={(iso) => {
                  setProblem(null);
                  if (iso !== start) key.current = '';
                  setStart(iso);
                }}
                onNext={() => go(3)}
                onRetry={() => void loadSlots()}
                onFallback={() => setMode('fallback')}
                telegramUrl={telegramUrl}
                businessZone={businessZone}
              />
            )}
            {step === 3 && start && (
              <SrReviewStep
                answers={{ audience: 'person', note: [idea.name.trim(), idea.summary.trim()].filter(Boolean).join('؛ ') }}
                labels={{ route: labelOf(T.country.options, idea.country), stage: labelOf(T.stage.options, idea.stage), horizon: applied ? T.code.withPlan(labelOf(T.plan.options, idea.plan), priceFa(priceWith(applied.terms, idea.plan)), applied.code) : labelOf(T.plan.options, idea.plan) }}
                details={details}
                start={start}
                end={end}
                tz={tz}
                zoneName={zoneName(tz)}
                zoneNameOf={zoneName}
                zonePicked={zonePicked}
                onZone={(z) => {
                  setZonePicked(true);
                  setTz(z);
                }}
                businessZone={businessZone}
                submitting={sending}
                problem={alert}
                onEdit={(s) => go(s === 0 ? 0 : s === 1 ? 2 : 1)}
                onConfirm={() => void confirm()}
              />
            )}
          </section>
        </div>
      )}
    </div>
  );
}

export default function SrIdeaBooking(props: Props) {
  return (
    <IdeaBookingCopyProvider>
      <Flow {...props} />
    </IdeaBookingCopyProvider>
  );
}
