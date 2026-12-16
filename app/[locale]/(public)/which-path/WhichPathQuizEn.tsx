'use client';

// ============================================================================
// app/[locale]/(public)/which-path/WhichPathQuizEn.tsx
// The English assessment. Same sequencing as components/fa/PathQuiz.tsx (one
// question per screen, the shared scorer, a result with its reason, optional
// lead capture), with English copy from ./en-copy and left-to-right arrows.
//
// Two deliberate differences from the Persian quiz:
//  - The page's H1 lives in the server-rendered hero, so this component never
//    renders one; its screens use H2.
//  - It does not call lib/fa/quiz-memory's remember(). That store greets
//    readers on the Persian guides with a Persian title and a Persian guide
//    path; writing an English result into it would greet them wrongly.
// ============================================================================
import React, { useEffect, useRef, useState, useTransition } from 'react';
import { ArrowLeft, ArrowRight, RotateCcw, Send } from 'lucide-react';
import { Link } from '@/routing';
import type { QuizAnswers } from '@/lib/fa/path-quiz';
import { trackLead } from '@/lib/analytics';
import { sendWhichPathLead } from './actions';
import { attachLeadSource } from '@/lib/lead-source';
import { enIntro, enQuestions, enUi, recommendPathEn, type EnRecommendation } from './en-copy';

type Stage = 'intro' | 'quiz' | 'result';

const btnDark =
  'inline-flex items-center gap-3 rounded-full bg-[#1a1a1a] px-7 py-4 font-sans text-sm font-bold text-[#F2F0E9] transition-colors hover:bg-[#CCFF00] hover:text-[#1a1a1a]';

/**
 * Class sets per skin. `paper` is the live page, unchanged; `silk` is the
 * website v2 template (SrWhichPathEn): Silk tokens, 44px targets, visible
 * focus. Same markup, words and behaviour in both.
 */
const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';
const SKIN = {
  paper: {
    chip: 'mb-6 inline-block bg-[#CCFF00] px-2 py-1 font-sans text-[11px] font-bold uppercase tracking-[0.14em] text-[#1a1a1a]',
    list: 'mb-8 grid gap-1 font-sans text-[15px] text-[#1a1a1a]/70 sm:grid-cols-2',
    listNum: 'tabular-nums text-[#1a1a1a]/40',
    btn: btnDark,
    small: 'mt-6 max-w-md font-sans text-xs text-[#1a1a1a]/55',
    step: 'font-sans text-xs font-bold tabular-nums text-[#1a1a1a]/55',
    barOn: 'bg-[#1a1a1a]',
    barOff: 'bg-[#1a1a1a]/15',
    qTitle: 'mb-3 font-serif text-3xl leading-tight md:text-4xl',
    hint: 'font-sans text-sm text-[#1a1a1a]/60',
    options: 'mt-8 grid gap-px border border-[#1a1a1a]/20 bg-[#1a1a1a]/20',
    option: 'p-5 text-left transition-colors sm:p-6',
    optionOn: 'bg-[#1a1a1a] text-[#F2F0E9]',
    optionOff: 'bg-[#F2F0E9] hover:bg-[#1a1a1a]/5',
    optionLabel: 'block font-sans text-lg font-bold',
    detail: 'mt-1 block font-sans text-sm',
    detailOn: 'text-[#F2F0E9]/70',
    detailOff: 'text-[#1a1a1a]/55',
    back: 'inline-flex items-center gap-2 font-sans text-sm font-bold text-[#1a1a1a]/60 hover:text-[#1a1a1a]',
    resultTitle: 'mb-6 font-serif text-4xl leading-tight md:text-6xl',
    why: 'mb-6 font-sans text-lg leading-relaxed text-[#1a1a1a]/80 md:text-xl',
    note: 'mb-8 border-l-4 border-[#1a1a1a] bg-white px-4 py-3 font-sans text-sm text-[#1a1a1a]/75',
    noteStrong: 'text-[#1a1a1a]',
    restart: 'inline-flex items-center gap-2 rounded-full border border-[#1a1a1a] px-6 py-4 font-sans text-sm font-bold transition-colors hover:bg-[#1a1a1a] hover:text-[#F2F0E9]',
    leadSection: 'border-t border-[#1a1a1a] pt-12',
    leadTitle: 'mb-4 font-serif text-2xl md:text-3xl',
    leadBody: 'mb-8 max-w-xl font-sans leading-relaxed text-[#1a1a1a]/70',
    done: 'border-l-4 border-[#CCFF00] py-4 pl-6 font-sans font-bold',
    label: 'grid gap-1 font-sans text-xs font-bold text-[#1a1a1a]/60',
    input: 'border border-[#1a1a1a]/30 bg-white px-4 py-3 text-base font-normal text-[#1a1a1a] outline-none focus:border-[#1a1a1a]',
    tg: 'border-b border-[#1a1a1a] pb-0.5 font-sans text-sm font-bold hover:border-[#1a1a1a]/40 hover:text-[#1a1a1a]/60',
    error: 'font-sans text-sm text-[#b91c1c]',
    disclaimer: 'mt-12 max-w-xl font-sans text-xs text-[#1a1a1a]/55',
  },
  silk: {
    chip: 'mb-6 inline-block rounded-full border border-sr-saffron/55 bg-white px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink',
    list: 'mb-8 grid gap-1.5 text-[15px] text-sr-mulberry-ink sm:grid-cols-2',
    listNum: 'tabular-nums font-bold text-sr-gold-ink',
    btn: `inline-flex min-h-11 items-center gap-3 rounded-full bg-sr-mulberry px-7 py-4 text-sm font-black text-white transition-colors duration-150 hover:bg-sr-saffron hover:text-sr-mulberry-deep ${FOCUS}`,
    small: 'mt-6 max-w-md text-xs text-sr-ink-muted',
    step: 'text-xs font-bold tabular-nums text-sr-ink-muted',
    barOn: 'rounded-full bg-sr-saffron',
    barOff: 'rounded-full bg-sr-mulberry/15',
    qTitle: 'mb-3 text-[clamp(24px,2.6vw,32px)] font-black leading-[1.25] text-sr-mulberry',
    hint: 'text-sm text-sr-ink-muted',
    options: 'mt-8 grid gap-2.5',
    option: `min-h-11 rounded-sr-card border p-5 text-left transition-colors duration-150 sm:p-6 ${FOCUS}`,
    optionOn: 'border-sr-mulberry bg-sr-mulberry text-white',
    optionOff: 'border-sr-line-light bg-white text-sr-mulberry hover:border-sr-saffron hover:bg-sr-blush-tint',
    optionLabel: 'block text-lg font-extrabold',
    detail: 'mt-1 block text-sm',
    detailOn: 'text-white/80',
    detailOff: 'text-sr-ink-muted',
    back: `inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-bold text-sr-ink-muted hover:text-sr-mulberry ${FOCUS}`,
    resultTitle: 'mb-6 text-[clamp(30px,4vw,48px)] font-black leading-[1.2] text-sr-mulberry [text-wrap:balance]',
    why: 'mb-6 text-lg leading-[1.65] text-sr-mulberry-ink md:text-xl',
    note: 'mb-8 rounded-sr-row border-s-4 border-sr-saffron bg-sr-blush px-4 py-3 text-sm text-sr-mulberry-ink',
    noteStrong: 'text-sr-mulberry',
    restart: `inline-flex min-h-11 items-center gap-2 rounded-full border-[1.5px] border-sr-mulberry px-6 py-4 text-sm font-extrabold text-sr-mulberry transition-colors duration-150 hover:bg-sr-mulberry hover:text-white ${FOCUS}`,
    leadSection: 'border-t border-sr-line-light pt-12',
    leadTitle: 'mb-4 text-2xl font-black text-sr-mulberry md:text-3xl',
    leadBody: 'mb-8 max-w-xl leading-[1.65] text-sr-mulberry-ink',
    done: 'rounded-sr-row border-s-4 border-sr-saffron bg-sr-blush py-4 ps-6 font-bold text-sr-mulberry',
    label: 'grid gap-1 text-xs font-bold text-sr-mulberry',
    input: 'min-h-11 rounded-sr-row border border-sr-line-light bg-white px-4 py-3 text-base font-normal text-sr-mulberry-ink outline-none focus:border-sr-mulberry focus-visible:ring-2 focus-visible:ring-sr-saffron',
    tg: `inline-flex min-h-11 items-center rounded-sm text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 hover:decoration-2 ${FOCUS}`,
    error: 'text-sm font-bold text-red-700',
    disclaimer: 'mt-12 max-w-xl text-xs text-sr-ink-muted',
  },
} as const;

export default function WhichPathQuizEn({ skin = 'paper' }: { skin?: keyof typeof SKIN }) {
  const K = SKIN[skin];
  const [stage, setStage] = useState<Stage>('intro');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Partial<QuizAnswers>>({});
  const [result, setResult] = useState<EnRecommendation | null>(null);
  const [leadState, setLeadState] = useState<'idle' | 'done' | 'error'>('idle');
  const [pending, startTransition] = useTransition();

  const q = enQuestions[step];
  const total = enQuestions.length;
  const current = answers[q.id];

  // Silk skin only: each screen swap unmounts or disables the control that had
  // focus (Start, a disabled Next, Start again), which dropped keyboard focus to
  // <body>. Move it to the new screen's heading, or back to Start. The paper
  // skin (the live page) keeps its behaviour.
  const moveFocus = useRef(false);
  const screenHeading = useRef<HTMLHeadingElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const swap = () => {
    if (skin === 'silk') moveFocus.current = true;
  };
  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    (stage === 'intro' ? startButton.current : screenHeading.current)?.focus();
  }, [stage, step]);

  const choose = (value: QuizAnswers[keyof QuizAnswers]) => setAnswers((a) => ({ ...a, [q.id]: value }));

  const next = () => {
    swap();
    if (step < total - 1) {
      setStep(step + 1);
      return;
    }
    setResult(recommendPathEn(answers as QuizAnswers));
    setStage('result');
  };

  const restart = () => {
    swap();
    setAnswers({});
    setStep(0);
    setResult(null);
    setLeadState('idle');
    setStage('intro');
  };

  const submitLead = (form: FormData) => {
    for (const [k, v] of Object.entries(answers)) form.set(k, String(v));
    form.set('locale', 'en');
    const source = attachLeadSource(form);
    startTransition(async () => {
      try {
        const r = await sendWhichPathLead(form);
        if (r.success) trackLead('path_quiz', 'en', r.eventId, source);
        setLeadState(r.success ? 'done' : 'error');
      } catch {
        setLeadState('error');
      }
    });
  };

  if (stage === 'intro') {
    return (
      <div className="max-w-3xl">
        <span className={K.chip}>{enIntro.eyebrow}</span>
        <ol className={K.list}>
          {enQuestions.map((x, i) => (
            <li key={x.id} className="flex gap-2">
              <span className={K.listNum}>{i + 1}.</span>
              {x.title}
            </li>
          ))}
        </ol>
        <button
          ref={startButton}
          type="button"
          onClick={() => {
            swap();
            setStage('quiz');
          }}
          className={`group ${K.btn} px-8 py-5 text-base`}
        >
          {enIntro.start}
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </button>
        <p className={K.small}>{enIntro.privacy}</p>
      </div>
    );
  }

  if (stage === 'quiz') {
    return (
      <div className="max-w-3xl">
        <div className="mb-8 flex items-center justify-between gap-4">
          <span className={K.step} aria-live="polite">
            {enUi.stepOf(step + 1, total)}
          </span>
          <div className="flex gap-1" aria-hidden="true">
            {enQuestions.map((_, i) => (
              <span key={i} className={`h-1 w-6 sm:w-8 ${i <= step ? K.barOn : K.barOff}`} />
            ))}
          </div>
        </div>

        <h2 ref={screenHeading} tabIndex={skin === 'silk' ? -1 : undefined} className={skin === 'silk' ? `${K.qTitle} outline-none` : K.qTitle}>
          {q.title}
        </h2>
        {q.hint && <p className={K.hint}>{q.hint}</p>}

        <div role="radiogroup" aria-label={q.title} className={K.options}>
          {q.options.map((o) => {
            const selected = current === o.value;
            return (
              <button
                key={String(o.value)}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => choose(o.value)}
                className={`${K.option} ${selected ? K.optionOn : K.optionOff}`}
              >
                <span className={K.optionLabel}>{o.label}</span>
                {o.detail && <span className={`${K.detail} ${selected ? K.detailOn : K.detailOff}`}>{o.detail}</span>}
              </button>
            );
          })}
        </div>

        <div className="mt-10 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              swap();
              if (step === 0) setStage('intro');
              else setStep(step - 1);
            }}
            className={K.back}
          >
            <ArrowLeft className="h-4 w-4" />
            {enUi.back}
          </button>
          <button
            type="button"
            disabled={current === undefined}
            onClick={next}
            className={`group ${K.btn} disabled:cursor-not-allowed disabled:opacity-30`}
          >
            {step === total - 1 ? enUi.finish : enUi.next}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="max-w-3xl">
      <span className={K.chip}>{enUi.resultLabel}</span>
      <h2
        ref={screenHeading}
        tabIndex={skin === 'silk' ? -1 : undefined}
        className={skin === 'silk' ? `${K.resultTitle} outline-none` : K.resultTitle}
        data-result={result.path}
      >
        {result.title}
      </h2>
      <p className={K.why}>{result.why}</p>
      {result.note && (
        <p className={K.note}>
          <strong className={K.noteStrong}>Note for applicants from sanctioned countries.</strong> {result.note}
        </p>
      )}

      <div className="mb-16 flex flex-wrap gap-4">
        <Link href={result.href} className={`group ${K.btn} px-8 py-5`}>
          {enUi.readMore}
          <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
        </Link>
        <button
          type="button"
          onClick={restart}
          className={K.restart}
        >
          <RotateCcw className="h-4 w-4" />
          {enUi.restart}
        </button>
      </div>

      <section aria-labelledby="lead-h" className={K.leadSection}>
        <h3 id="lead-h" className={K.leadTitle}>{enUi.lead.heading}</h3>
        <p className={K.leadBody}>{enUi.lead.body}</p>

        {leadState === 'done' ? (
          <p className={K.done} role="status">{enUi.lead.done}</p>
        ) : (
          <form action={submitLead} className="grid max-w-xl gap-4">
            <label className={K.label}>
              {enUi.lead.name}
              <input name="name" required autoComplete="name" className={K.input} />
            </label>
            <label className={K.label}>
              {enUi.lead.email}
              <input name="email" type="email" autoComplete="email" className={K.input} />
            </label>
            <label className={K.label}>
              {enUi.lead.telegram}
              <input name="telegram" className={K.input} />
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <button type="submit" disabled={pending} className={`${K.btn} disabled:opacity-50`}>
                {pending ? enUi.lead.sending : enUi.lead.submit}
                <Send className="h-4 w-4" />
              </button>
              <a
                href={enUi.lead.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={K.tg}
              >
                {enUi.lead.telegramCta}
              </a>
            </div>
            {leadState === 'error' && <p className={K.error} role="alert">{enUi.lead.error}</p>}
          </form>
        )}
      </section>

      <p className={K.disclaimer}>{enUi.disclaimer}</p>
    </div>
  );
}
