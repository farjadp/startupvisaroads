'use client';
// ============================================================================
// Component: components/silk-road/assessment/SrPathQuiz.tsx
// /fa/which-path, website v2 (spec 07 §3 A, §5 A): the desk (question or
// result on the white pane, photo + route rings + answer ledger on the navy
// pane) and, after a result, the lead postcard. A re-skin over the live flow:
// the state machine is lib/silk-road/quiz-flow (the result only from
// recommendPath), the memory is remember(), the lead goes through the same
// sendWhichPathLead with the same payload (prepareWhichPathLead ≡ PathQuiz's
// form line) and trackLead fires on success only. components/fa/PathQuiz.tsx
// is unchanged and still renders with the switch off.
// ============================================================================
import React, { useCallback, useEffect, useReducer, useRef, useState, useTransition } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Send } from 'lucide-react';
import { remember } from '@/lib/fa/quiz-memory';
import { flagFor } from '@/lib/fa/flags';
import { toPersianDigits as fa } from '@/lib/fa/format';
import { nextIndex } from '@/lib/silk-road/keys';
import type { PathId, QuizAnswers } from '@/lib/fa/path-quiz';
import {
  QUIZ_TOTAL,
  canFastFinish,
  hasErrors,
  initialQuiz,
  ledgerItems,
  prepareWhichPathLead,
  quizFlow,
  ringProgress,
  runLead,
  validateWhichPathLead,
  type QuizAction,
  type QuizState,
  type WhichPathLeadErrors,
} from '@/lib/silk-road/quiz-flow';
import { questions, ui, intro } from '@/content/fa/which-path';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';
import { sendWhichPathLead } from '@/app/[locale]/(public)/which-path/actions';
import { trackLead } from '@/lib/analytics';
import { attachLeadSource } from '@/lib/lead-source';
import { useHydratedReducedMotion } from '@/components/fa/motion/useHydratedReducedMotion';
import Flag from '@/components/fa/Flag';
import SrDesk from '../SrDesk';
import SrField from '../SrField';
import SrLeadCard from '../SrLeadCard';
import { SrRadioCard } from '../SrChoiceCard';
import SrRouteRings from './SrRouteRings';
import SrAnswerLedger from './SrAnswerLedger';
import SrQuizResult from './SrQuizResult';

export type QuizPhoto = { src: string; alt: string };

const ringMul = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const EASE = [0.16, 1, 0.3, 1] as const;

const reducer = (s: QuizState, a: QuizAction) => quizFlow(s, a);

export default function SrPathQuiz({ photos, defaultPhoto }: { photos: Partial<Record<PathId, QuizPhoto>>; defaultPhoto: QuizPhoto }) {
  const [state, dispatch] = useReducer(reducer, initialQuiz);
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
  const focusNext = useRef<'question' | 'result' | null>(null);

  const { view, step, answers, result } = state;
  const q = questions[step];
  const current = answers[q.id];
  const items = ledgerItems(questions, answers);
  const progress = ringProgress(state, QUIZ_TOTAL);
  const done = questions.map((x) => answers[x.id] !== undefined);

  // The remembered recommendation (live behaviour): every result, this browser only.
  useEffect(() => {
    if (result) remember({ href: result.href, title: result.title, at: new Date().toISOString() });
  }, [result]);

  /**
   * Focus moves to the new heading through its ref callback when it mounts
   * (each question and the result is keyed, so it mounts fresh).
   */
  const takeFocus = useCallback(
    (el: HTMLHeadingElement | null) => {
      if (!el || !focusNext.current) return;
      focusNext.current = null;
      el.focus({ preventScroll: true });
      const top = deskRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) deskRef.current?.scrollIntoView({ block: 'start', behavior: reduced ? 'auto' : 'smooth' });
    },
    [reduced],
  );

  useEffect(() => {
    if (leadState === 'done') doneRef.current?.focus();
  }, [leadState]);

  const act = (a: QuizAction) => {
    const nextState = quizFlow(state, a);
    focusNext.current = nextState !== state ? (nextState.view === 'result' ? 'result' : 'question') : null;
    // Same question (a chip for the open question): nothing remounts, focus now.
    if (nextState.view === 'question' && state.view === 'question' && nextState.step === state.step) {
      focusNext.current = null;
      document.getElementById(`wp-q-${q.id}`)?.focus();
    }
    if (a.type === 'restart') {
      setLeadState('idle');
      setErrors({});
    }
    dispatch(a);
  };

  const choose = (value: QuizAnswers[keyof QuizAnswers]) => dispatch({ type: 'choose', id: q.id, value });

  const onOptionKey = (i: number) => (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === ' ') {
      e.preventDefault();
      choose(q.options[i].value as QuizAnswers[keyof QuizAnswers]);
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (current !== undefined) act({ type: 'next' });
      else choose(q.options[i].value as QuizAnswers[keyof QuizAnswers]);
      return;
    }
    const to = nextIndex(i, e.key, q.options.length, 'rtl');
    if (to === null) return;
    e.preventDefault();
    choose(q.options[to].value as QuizAnswers[keyof QuizAnswers]);
    optionRefs.current[to]?.focus();
  };

  const checkedIdx = q.options.findIndex((o) => o.value === current);
  const tabFor = (i: number) => (checkedIdx === -1 ? (i === 0 ? 0 : -1) : i === checkedIdx ? 0 : -1);
  const isLast = step === QUIZ_TOTAL - 1;
  const canNext = current !== undefined;

  const photo = view === 'result' && result ? (photos[result.path] ?? defaultPhoto) : defaultPhoto;
  const resultFlag = result && result.path !== 'too-early' ? flagFor(result.href) : null;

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
    const source = prepareWhichPathLead(form, answers, attachLeadSource);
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

  // ------------------------------------------------------------------ panes
  const main = (
    <div className="flex h-full flex-col gap-3 px-[18px] pb-6 pt-4 sm:gap-[18px] sm:pt-6 sm:px-7 lg:px-10 lg:pb-[26px] lg:pt-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sr-line-light pb-3.5">
        <p className="text-[18px] font-black leading-[1.3] text-sr-mulberry sm:text-[22px]">{L.paneLabel}</p>
        <p className="rounded-full bg-sr-blush px-3 py-1 text-[12.5px] font-extrabold text-sr-mulberry">{intro.eyebrow}</p>
      </div>

      <noscript>
        <p className="rounded-sr-card bg-sr-blush-tint px-4 py-3 text-[14px] leading-[1.8] text-sr-mulberry-ink">
          {L.noscript}{' '}
          <a href={ui.lead.telegramUrl} target="_blank" rel="noopener noreferrer" className="font-extrabold text-sr-gold-ink underline underline-offset-4">
            {ui.lead.telegramCta}
          </a>
        </p>
      </noscript>

      <div className="min-h-[360px] flex-1">
        {/* The outgoing view leaves at once and the new one slides in from the
            reading-forward side: no exit phase, so fast keyboard use can never
            act on a view that is on its way out. */}
        {view === 'question' ? (
            <motion.div
              key={`q-${step}`}
              initial={reduced || firstPaint.current ? false : { opacity: 0, x: state.dir === 1 ? -24 : 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={reduced ? { duration: 0 } : { duration: 0.25, ease: EASE }}
              className="flex flex-col gap-3.5 sm:gap-[18px]"
            >
              <div>
                <p className="text-[12.5px] font-extrabold text-sr-gold-ink">{ui.stepOf(step + 1, QUIZ_TOTAL)}</p>
                <h2 ref={takeFocus} tabIndex={-1} id={`wp-q-${q.id}`} className="mt-1.5 text-[clamp(23px,2.3vw,29px)] font-black leading-[1.38] text-sr-mulberry [text-wrap:balance] focus:outline-none [&:focus-visible]:!outline-none [&:focus-visible]:!shadow-none">
                  {q.title}
                </h2>
                {q.hint && (
                  <p id={`wp-q-${q.id}-hint`} className="mt-1.5 text-[13.5px] leading-[1.8] text-sr-ink-muted">
                    {q.hint}
                  </p>
                )}
              </div>
              <div role="radiogroup" aria-labelledby={`wp-q-${q.id}`} aria-describedby={q.hint ? `wp-q-${q.id}-hint` : undefined} className="flex flex-col gap-2 sm:gap-2.5">
                {q.options.map((o, i) => (
                  <SrRadioCard
                    key={String(o.value)}
                    buttonRef={(el) => {
                      optionRefs.current[i] = el;
                    }}
                    checked={o.value === current}
                    label={o.label}
                    detail={o.detail}
                    tabIndex={tabFor(i)}
                    onSelect={() => choose(o.value as QuizAnswers[keyof QuizAnswers])}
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
                  className={`group inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-full bg-sr-saffron px-7 py-3 text-[14.5px] font-black text-sr-mulberry-deep transition-colors duration-150 ${canNext ? 'hover:bg-sr-saffron-soft active:translate-y-px' : 'cursor-not-allowed opacity-45'} ${ringMul}`}
                >
                  {isLast ? ui.finish : ui.next}
                  <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                </button>
                <span id="wp-next-hint" className="sr-only">
                  {L.disabledHint}
                </span>
                {canFastFinish(state) && !isLast && (
                  <button
                    type="button"
                    onClick={() => act({ type: 'showResult' })}
                    className={`inline-flex min-h-11 items-center justify-center rounded-sm px-2 text-[13.5px] font-extrabold text-sr-ink-muted underline underline-offset-4 hover:text-sr-mulberry ${ringMul}`}
                  >
                    {L.fastFinish}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => step > 0 && act({ type: 'prev' })}
                  aria-disabled={step === 0}
                  className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-sr-line-light bg-white px-5 py-2.5 text-[13.5px] font-extrabold text-sr-mulberry transition-colors duration-150 sm:ms-auto ${step === 0 ? 'cursor-not-allowed opacity-40' : 'hover:border-sr-mulberry hover:bg-sr-blush-tint'} ${ringMul}`}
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
              <SrQuizResult result={result} headingRef={takeFocus} onEdit={() => act({ type: 'edit' })} onRestart={() => act({ type: 'restart' })} />
            </motion.div>
          ) : null}
      </div>

      <div className="lg:hidden">
        <SrAnswerLedger tone="light" items={items} current={view === 'question' ? step : -1} total={QUIZ_TOTAL} onJump={(i) => act({ type: 'jump', step: i })} />
      </div>

      <p className="border-t border-sr-line-light pt-3.5 text-[12.5px] leading-[1.8] text-sr-ink-muted">{view === 'result' ? ui.disclaimer : intro.privacy}</p>
    </div>
  );

  const aside = (
    <div className="relative flex h-[96px] flex-col justify-between overflow-hidden bg-sr-mulberry-deep px-4 py-3 sm:h-[168px] md:h-[200px] md:px-6 md:py-4 lg:h-full lg:min-h-[580px] lg:px-8 lg:py-7">
      <AnimatePresence initial={false}>
        <motion.div
          key={photo.src}
          initial={reduced ? false : { opacity: 0 }}
          animate={{ opacity: 0.74 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          className="absolute inset-0"
        >
          <Image src={photo.src} alt={photo.alt} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover object-[center_45%]" />
        </motion.div>
      </AnimatePresence>
      <div aria-hidden="true" className="absolute inset-0 bg-sr-pano-scrim" />
      <div className="relative flex flex-wrap items-center gap-2">
        <p className="inline-flex items-center gap-1 rounded-full border border-sr-saffron/55 bg-sr-mulberry-deep/[0.78] px-3 py-1 text-[13px] font-extrabold text-sr-saffron-soft">
          {view === 'result' ? (
            L.resultCounter
          ) : (
            <>
              <span className="inline-block h-[1.6em] overflow-hidden align-bottom">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={step}
                    initial={reduced ? false : { y: 8, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -8, opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.15 }}
                    className="inline-block"
                  >
                    {fa(step + 1)}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span> / {fa(QUIZ_TOTAL)}</span>
            </>
          )}
        </p>
        <p className="hidden rounded-full bg-sr-mulberry-deep/[0.78] px-3 py-1 text-[12.5px] font-bold text-white/90 sm:block">
          {view === 'result' && result ? result.title : L.caption}
        </p>
      </div>
      <div className="relative mx-auto w-full max-w-[280px] sm:max-w-[540px]">
        <SrRouteRings count={QUIZ_TOTAL} current={view === 'question' ? step : -1} progress={progress} done={done} flag={resultFlag} final={view === 'result'} />
      </div>
      <div className="relative hidden lg:block">
        <SrAnswerLedger tone="navy" items={items} current={view === 'question' ? step : -1} total={QUIZ_TOTAL} onJump={(i) => act({ type: 'jump', step: i })} />
      </div>
    </div>
  );

  return (
    <>
      <div ref={deskRef} id="assessment" className="scroll-mt-24">
        <SrDesk ratio="quiz" asideFirst asideLabel={L.caption} main={main} aside={aside} />
      </div>

      {view === 'result' && result && (
        <div className="mt-6">
          <SrLeadCard
            headingId="wp-lead-heading"
            heading={ui.lead.heading}
            body={<p>{ui.lead.body}</p>}
            postage={
              leadState === 'done' ? (
                <svg viewBox="0 0 24 24" className="size-7" fill="none">
                  <path d="M5 12.5 10 17l9-10" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" pathLength={1} className="stroke-sr-mulberry motion-safe:animate-sr-tick" />
                </svg>
              ) : resultFlag ? (
                <Flag code={resultFlag} className="h-6 w-auto" />
              ) : null
            }
            aside={<p className="text-[12.5px] leading-[1.8] text-sr-ink-muted">{ui.disclaimer}</p>}
          >
            {leadState === 'done' ? (
              <div ref={doneRef} tabIndex={-1} role="status" className="rounded-sr-card bg-sr-blush-tint px-5 py-4 text-[15px] font-bold leading-[1.8] text-sr-mulberry focus:outline-none [&:focus-visible]:!outline-none [&:focus-visible]:!shadow-none">
                {ui.lead.done}
              </div>
            ) : (
              <form action={submitLead} noValidate aria-busy={pending} className="grid gap-4">
                <SrField
                  ref={nameRef}
                  id="wp-lead-name"
                  name="name"
                  label={ui.lead.name}
                  required
                  requiredLabel={L.required}
                  autoComplete="name"
                  error={errors.name ? L.errors.name : undefined}
                />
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
                    error={contactError}
                  />
                  <SrField id="wp-lead-telegram" name="telegram" dir="ltr" autoCapitalize="off" spellCheck={false} label={ui.lead.telegram} />
                </div>
                <p className="text-[12.5px] leading-[1.8] text-sr-ink-muted">{L.privacyLead}</p>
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
