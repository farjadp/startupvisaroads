'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrRouteFinder.tsx
// /fa/which-path, website v2 (template 07 rebuilt on the app's matching
// engine, 14 Dec 2026; frame «Readiness», spec 07-readiness-update). One
// centred 860px card: the open question (or the result) on top, the route
// rings and the answer chips in a strip under it. Stage 1 asks who the
// reader is; stage 2 asks only the facts that route's criteria check, each
// skippable; stage 3 the tie-break priority. The result is computed here,
// in the browser, by lib/fa/route-finder over the route list the server
// passed in. Answers leave the page only if the reader sends the lead form.
// ============================================================================
import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState, useTransition } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Send } from 'lucide-react';
import { remember } from '@/lib/fa/quiz-memory';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { nextIndex } from '@/lib/silk-road/keys';
import { toUsdExact } from '@/lib/fx';
import { OPTIONS, PRIORITIES, PERSONAS, SKIP, bookingHrefFromFinder, findLever, runFinder, type FinderRoute, type StepId } from '@/lib/fa/route-finder';
import {
  finderFlow,
  finderFormFields,
  finderLedger,
  householdSizeOf,
  initialFinder,
  stepsOf,
  toAnswers,
  valueAt,
  type FinderAction,
  type FinderState,
} from '@/lib/silk-road/finder-flow';
import { hasErrors, runLead, validateWhichPathLead, type WhichPathLeadErrors } from '@/lib/silk-road/quiz-flow';
import { finder as F, finderQuestion, intro, ui } from '@/content/fa/which-path';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';
import { sendWhichPathLead } from '@/app/[locale]/(public)/which-path/actions';
import { trackLead } from '@/lib/analytics';
import { attachLeadSource } from '@/lib/lead-source';
import { useHydratedReducedMotion } from '@/components/fa/motion/useHydratedReducedMotion';
import Flag from '@/components/fa/Flag';
import SrDesk from '../SrDesk';
import SrField from '../SrField';
import SrLeadCard from '../SrLeadCard';
import SrLatin from '../guide/SrLatin';
import { SrRadioCard } from '../SrChoiceCard';
import SrRouteRings from './SrRouteRings';
import SrAnswerLedger from './SrAnswerLedger';
import SrFinderResult, { flagOf } from './SrFinderResult';

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const EASE = [0.16, 1, 0.3, 1] as const;

type Opt = { id: string; label: string; detail?: string };
type Step = { id: StepId; title: string; hint?: string; options: Opt[]; stage: 1 | 2 | 3 };

/** The open step's copy and options, in the order the engine lists them. */
function stepCopy(id: StepId): Step {
  if (id === 'persona') return { id, stage: 1, title: F.persona.title, hint: F.persona.hint, options: PERSONAS.map((p) => ({ id: p, ...F.persona.options[p] })) };
  if (id === 'priority') return { id, stage: 3, title: F.priority.title, hint: F.priority.hint, options: PRIORITIES.map((p) => ({ id: p, ...F.priority.options[p] })) };
  const q = finderQuestion(id);
  return { id, stage: 2, title: q.title, hint: q.hint, options: OPTIONS[id].map((o) => ({ id: o.id, ...q.options[o.id] })) };
}

function answerLabel(id: StepId, value: string): string {
  if (value === SKIP) return F.skipped;
  return stepCopy(id).options.find((o) => o.id === value)?.label ?? value;
}

const reducer = (s: FinderState, a: FinderAction) => finderFlow(s, a);

export default function SrRouteFinder({ routes, fxDate }: { routes: FinderRoute[]; fxDate: string }) {
  const [state, dispatch] = useReducer(reducer, initialFinder);
  const [leadState, setLeadState] = useState<'idle' | 'done' | 'error'>('idle');
  const [errors, setErrors] = useState<WhichPathLeadErrors>({});
  const [pending, startTransition] = useTransition();
  const reduced = useHydratedReducedMotion();
  /** The first question is painted in its final state (server HTML and no-JS readers see it); only later swaps slide. */
  const firstPaint = useRef(true);
  useEffect(() => {
    firstPaint.current = false;
  }, []);

  const deskRef = useRef<HTMLDivElement>(null);
  const optionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  /** Move focus only after a reader's action, never on first load. */
  const focusNext = useRef(false);

  const steps = stepsOf(state);
  const total = steps.length;
  const id = steps[state.step];
  const step = stepCopy(id);
  const current = valueAt(state, id);
  const view = state.view;

  const answers = useMemo(() => toAnswers(state), [state]);
  const result = useMemo(() => (view === 'result' ? runFinder(answers, routes, toUsdExact) : null), [view, routes, answers]);
  const lever = useMemo(() => (view === 'result' ? findLever(answers, routes, toUsdExact) : null), [view, routes, answers]);
  const top = result?.top[0];
  const topFlag = top ? flagOf(top.country) : null;

  // The remembered recommendation (live behaviour): the top route's guide, this browser only.
  useEffect(() => {
    if (top?.guide) remember({ href: `/fa${top.guide}`, title: top.name, at: new Date().toISOString() });
  }, [top]);

  const takeFocus = useCallback(
    (el: HTMLHeadingElement | null) => {
      if (!el || !focusNext.current) return;
      focusNext.current = false;
      el.focus({ preventScroll: true });
      const t = deskRef.current?.getBoundingClientRect().top ?? 0;
      if (t < 0) deskRef.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    },
    [reduced],
  );

  useEffect(() => {
    if (leadState === 'done') doneRef.current?.focus();
  }, [leadState]);

  const act = (a: FinderAction) => {
    const next = finderFlow(state, a);
    focusNext.current = next !== state;
    // Same step (a chip for the open question): nothing remounts, focus now.
    if (next.view === 'question' && state.view === 'question' && next.step === state.step) {
      focusNext.current = false;
      document.getElementById(`wp-q-${id}`)?.focus();
    }
    if (a.type === 'restart') {
      setLeadState('idle');
      setErrors({});
    }
    dispatch(a);
  };

  const choose = (value: string) => dispatch({ type: 'choose', value });

  const onOptionKey = (i: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
      choose(step.options[i].id);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (current !== undefined && current !== SKIP) act({ type: 'next' });
      else choose(step.options[i].id);
      return;
    }
    const to = nextIndex(i, e.key, step.options.length, 'rtl');
    if (to === null) return;
    e.preventDefault();
    choose(step.options[to].id);
    optionRefs.current[to]?.focus();
  };

  const checkedIdx = step.options.findIndex((o) => o.id === current);
  const tabFor = (i: number) => (checkedIdx === -1 ? (i === 0 ? 0 : -1) : i === checkedIdx ? 0 : -1);
  const isLast = state.step === total - 1;
  const canNext = current !== undefined;
  const ledger = finderLedger(state).map((it) => ({ idx: it.idx, title: it.id === 'persona' ? F.short.persona : it.id === 'priority' ? F.short.priority : F.short[it.id], label: answerLabel(it.id, it.value) }));
  const progress = view === 'result' ? 1 : total <= 1 ? 0 : state.step / (total - 1);
  const done = steps.map((s) => valueAt(state, s) !== undefined);
  // Before the persona is known the road has three rings (the three stages).
  const rings = state.persona ? total : 3;

  const submitLead = (form: FormData) => {
    const e = validateWhichPathLead({
      name: String(form.get('name') ?? ''),
      email: String(form.get('email') ?? ''),
      telegram: String(form.get('telegram') ?? ''),
    });
    setErrors(e);
    if (hasErrors(e)) {
      (e.name ? nameRef.current : contactRef.current)?.focus();
      return;
    }
    for (const [k, v] of finderFormFields(state)) form.set(k, v);
    const source = attachLeadSource(form);
    startTransition(async () => {
      try {
        const { state: s } = await runLead(form, sendWhichPathLead, (r) => trackLead('path_quiz', 'fa', r.eventId, source));
        setLeadState(s);
      } catch {
        setLeadState('error');
      }
    });
  };

  const contactError = errors.contact === 'email' ? L.errors.contactEmail : errors.contact ? L.errors.contact : undefined;

  /** The one live region: says the result has arrived (focus moves to its heading too). */
  const announce =
    view === 'result' && result
      ? top
        ? `${F.result.heading}: ${result.top.map((c) => c.name).join('، ')}`
        : F.result.nothing
      : '';

  // ------------------------------------------------------------------ panes
  const main = (
    <div className="flex flex-col gap-4 px-[18px] pb-6 pt-4 sm:gap-[18px] sm:px-8 sm:pt-6 lg:px-10">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sr-line-light pb-3.5">
        <p className="text-[18px] font-black leading-[1.3] text-sr-mulberry sm:text-[21px]">{F.paneLabel}</p>
        <p className="rounded-full bg-sr-blush px-3 py-1 text-[12.5px] font-extrabold text-sr-mulberry">{F.eyebrow}</p>
      </div>

      <noscript>
        <p className="rounded-sr-card bg-sr-blush-tint px-4 py-3 text-[14px] leading-[1.8] text-sr-mulberry-ink">
          {L.noscript}{' '}
          <a href={ui.lead.telegramUrl} target="_blank" rel="noopener noreferrer" className="font-extrabold text-sr-gold-ink underline underline-offset-4">
            {ui.lead.telegramCta}
          </a>
        </p>
      </noscript>

      <p role="status" className="sr-only">
        {announce}
      </p>

      <div className="min-h-[380px]">
        {view === 'question' ? (
          <motion.div
            key={`q-${id}`}
            initial={reduced || firstPaint.current ? false : { opacity: 0, x: state.dir === 1 ? -24 : 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.25, ease: EASE }}
            className="flex flex-col gap-3.5 sm:gap-[18px]"
          >
            <div>
              <p className="text-[12.5px] font-extrabold text-sr-gold-ink">
                {F.stageOf(step.stage)}
                {state.persona && <span className="text-sr-ink-muted"> · {F.stepOf(state.step + 1, total)}</span>}
              </p>
              <h2
                ref={takeFocus}
                tabIndex={-1}
                id={`wp-q-${id}`}
                className="mt-1.5 text-[clamp(22px,2.3vw,28px)] font-black leading-[1.4] text-sr-mulberry [text-wrap:balance] focus:outline-none [&:focus-visible]:!outline-none [&:focus-visible]:!shadow-none"
              >
                {step.title}
              </h2>
              {step.hint && (
                <p id={`wp-q-${id}-hint`} className="mt-1.5 text-[13.5px] leading-[1.8] text-sr-ink-muted">
                  <SrLatin text={step.hint} />
                </p>
              )}
            </div>
            <div
              role="radiogroup"
              aria-labelledby={`wp-q-${id}`}
              aria-describedby={step.hint ? `wp-q-${id}-hint` : undefined}
              className={`grid gap-2 sm:gap-2.5 ${step.options.length > 4 ? 'sm:grid-cols-2' : ''}`}
            >
              {step.options.map((o, i) => (
                <SrRadioCard
                  key={o.id}
                  buttonRef={(el) => {
                    optionRefs.current[i] = el;
                  }}
                  checked={o.id === current}
                  label={<SrLatin text={o.label} />}
                  detail={o.detail}
                  tabIndex={tabFor(i)}
                  onSelect={() => choose(o.id)}
                  onKeyDown={onOptionKey(i)}
                />
              ))}
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <button
                type="button"
                onClick={() => canNext && act({ type: 'next' })}
                aria-disabled={!canNext}
                aria-describedby={canNext ? undefined : 'wp-next-hint'}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-sr-saffron px-7 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 ${canNext ? 'hover:bg-sr-saffron-soft active:translate-y-px' : 'cursor-not-allowed opacity-45'} ${ringMul}`}
              >
                {isLast && state.persona ? ui.finish : ui.next}
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </button>
              <span id="wp-next-hint" className="sr-only">
                {L.disabledHint}
              </span>
              {id !== 'persona' && (
                <button
                  type="button"
                  onClick={() => act({ type: 'skip' })}
                  className={`inline-flex min-h-11 items-center justify-center rounded-sm px-2 text-[13.5px] font-extrabold text-sr-ink-muted underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}
                >
                  {F.skip}
                </button>
              )}
              <button
                type="button"
                onClick={() => state.step > 0 && act({ type: 'prev' })}
                aria-disabled={state.step === 0}
                className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-sr-line-light bg-white px-5 py-2.5 text-[13.5px] font-extrabold text-sr-mulberry transition-colors duration-150 sm:ms-auto ${state.step === 0 ? 'cursor-not-allowed opacity-40' : 'hover:border-sr-mulberry hover:bg-sr-blush-tint'} ${ringMul}`}
              >
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
                {ui.back}
              </button>
            </div>
          </motion.div>
        ) : result ? (
          <motion.div
            key="result"
            initial={reduced ? false : { opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={reduced ? { duration: 0 } : { duration: 0.25, ease: EASE }}
          >
            <SrFinderResult
              result={result}
              lever={lever}
              householdSize={householdSizeOf(state)}
              bookingHref={bookingHrefFromFinder(answers, top?.country)}
              fxDate={fxDate}
              headingRef={takeFocus}
              onEdit={() => act({ type: 'edit' })}
              onRestart={() => act({ type: 'restart' })}
            />
          </motion.div>
        ) : null}
      </div>

      <p className="border-t border-sr-line-light pt-3.5 text-[12.5px] leading-[1.8] text-sr-ink-muted">{view === 'result' ? ui.disclaimer : intro.privacy}</p>
    </div>
  );

  // The strip under the questions (spec 07-readiness §2): caption + count, the rings, the chips.
  const aside = (
    <div className="flex flex-col gap-3 bg-sr-mulberry-deep px-4 py-4 sm:px-8 lg:px-10">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[12.5px] font-bold text-white/90">{view === 'result' && top ? <SrLatin text={top.name} /> : F.caption}</p>
        <p className="inline-flex items-center gap-1 rounded-full border border-sr-saffron/55 px-3 py-1 text-[12.5px] font-extrabold text-sr-saffron-soft">
          {view === 'result' ? L.resultCounter : state.persona ? `${fa(state.step + 1)} / ${fa(total)}` : F.stageOf(1)}
        </p>
      </div>
      <div className="mx-auto h-[66px] w-full max-w-[540px] sm:h-[100px] md:h-[124px]">
        <SrRouteRings count={rings} current={view === 'question' ? (state.persona ? state.step : 0) : -1} progress={state.persona ? progress : 0} done={state.persona ? done : [false, false, false]} flag={topFlag} final={view === 'result'} />
      </div>
      <SrAnswerLedger tone="navy" items={ledger} current={view === 'question' ? state.step : -1} total={total} onJump={(i) => act({ type: 'jump', step: i })} />
    </div>
  );

  return (
    <>
      <div ref={deskRef} id="assessment" className="scroll-mt-24">
        <SrDesk ratio="quiz" layout="stacked" asideLabel={F.caption} main={main} aside={aside} />
      </div>

      {view === 'result' && result && (
        <div className="mx-auto mt-6 max-w-sr-quiz">
          <SrLeadCard
            headingId="wp-lead-heading"
            heading={ui.lead.heading}
            body={<p>{ui.lead.body}</p>}
            postage={
              leadState === 'done' ? (
                <svg viewBox="0 0 24 24" className="size-7" fill="none">
                  <path d="M5 12.5 10 17l9-10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="stroke-sr-mulberry motion-safe:animate-sr-tick" />
                </svg>
              ) : topFlag ? (
                <Flag code={topFlag} className="h-6 w-auto" />
              ) : null
            }
          >
            {leadState === 'done' ? (
              <div ref={doneRef} tabIndex={-1} role="status" className="rounded-sr-card bg-sr-blush-tint px-5 py-4 text-[15px] font-bold leading-[1.8] text-sr-mulberry focus:outline-none [&:focus-visible]:!outline-none [&:focus-visible]:!shadow-none">
                {ui.lead.done}
              </div>
            ) : (
              <form action={submitLead} noValidate aria-busy={pending} className="grid gap-4">
                <SrField ref={nameRef} id="wp-lead-name" name="name" label={ui.lead.name} required requiredLabel={L.required} autoComplete="name" error={errors.name ? L.errors.name : undefined} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <SrField
                    ref={contactRef}
                    id="wp-lead-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    dir="ltr"
                    label={ui.lead.email}
                    hint={L.leadContactHint}
                    error={contactError}
                  />
                  <SrField id="wp-lead-telegram" name="telegram" dir="ltr" autoCapitalize="off" spellCheck={false} label={L.leadTelegram} hint={L.leadContactHint} />
                </div>
                <p className="text-[12.5px] leading-[1.8] text-sr-ink-muted">{F.privacyLead}</p>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    aria-disabled={pending}
                    onClick={(e) => pending && e.preventDefault()}
                    className={`inline-flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-full bg-sr-saffron px-7 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 hover:bg-sr-saffron-soft sm:w-auto ${pending ? 'opacity-60' : ''} ${ringMul}`}
                  >
                    {pending ? ui.lead.sending : ui.lead.submit}
                  </button>
                  <a
                    href={ui.lead.telegramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-2 text-[13.5px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}
                  >
                    <Send aria-hidden="true" className="h-4 w-4" />
                    {ui.lead.telegramCta}
                  </a>
                </div>
                {leadState === 'error' && (
                  <p role="alert" className="text-[13.5px] font-bold leading-[1.8] text-sr-danger">
                    {ui.lead.error}
                  </p>
                )}
              </form>
            )}
          </SrLeadCard>
        </div>
      )}
    </>
  );
}
