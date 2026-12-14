'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrIntakeStep.tsx
// Step 1, «چند پرسش کوتاه» (spec 19-1 phase 2): three single-tap questions,
// one at a time, then an optional note. Each answer is a button with
// aria-pressed (tap = answer and move on), styled as 07's choice card.
// Answers collect above as small stamps with «تغییر». Focus moves to the
// next question's heading after a tap, never on load.
// ============================================================================
import React, { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import { flow as C } from '@/content/fa/booking';
import type { Option } from '@/content/fa/booking-options';
import type { Answers, Question } from '@/lib/booking/flow';
import { CARD, ON, OFF } from '../../SrChoiceCard';
import { RING, PRIMARY } from './ui';

export type IntakeOptions = {
  route: Option<string>[];
  stage: Option<string>[];
  horizon: Option<string>[];
  horizonTitle: string;
};

const KEYS = ['route', 'stage', 'horizon'] as const;

export default function SrIntakeStep({
  answers,
  question,
  prefilled,
  remembered,
  options,
  onAnswer,
  onQuestion,
  onNote,
  onNext,
  focusQuestion,
}: {
  answers: Answers;
  question: Question;
  prefilled: boolean;
  remembered: string | null;
  options: IntakeOptions;
  onAnswer: (key: (typeof KEYS)[number], value: string) => void;
  onQuestion: (q: Question) => void;
  onNote: (v: string) => void;
  onNext: () => void;
  /** Bumped by the parent after a user action that should move focus to the open question. */
  focusQuestion: number;
}) {
  const qHeading = useRef<HTMLHeadingElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focusQuestion === 0) return;
    // The note is a field: focus it so the reader can type; a question focuses its heading.
    (noteRef.current ?? qHeading.current)?.focus({ preventScroll: false });
  }, [focusQuestion]);

  const titles = [C.intake.route, C.intake.stage, options.horizonTitle];
  const lists = [options.route, options.stage, options.horizon];
  const answered = KEYS.map((k, i) => ({ k, i, label: lists[i].find((o) => o.value === answers[k])?.label })).filter((a) => a.label);

  return (
    <div className="flex flex-col gap-5">
      {(prefilled || remembered) && (
        <p className="rounded-sr-card border-s-[3.5px] border-sr-saffron bg-sr-blush-tint px-4 py-3 text-[13.5px] font-bold leading-[1.8] text-sr-mulberry">
          {C.intake.prefilled(remembered ?? '')}
        </p>
      )}

      {answered.length > 0 && (
        <div>
          <h3 className="sr-only">{C.intake.answersLabel}</h3>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {answered.map((a) => (
              <li key={a.k}>
                <button
                  type="button"
                  onClick={() => onQuestion(a.i as Question)}
                  className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-sr-saffron/70 bg-sr-paper-warm py-1.5 pe-2 ps-3 text-[13px] font-extrabold text-sr-mulberry transition-colors duration-150 hover:bg-sr-blush motion-safe:animate-sr-stamp motion-reduce:transition-none ${RING}`}
                >
                  <Check aria-hidden="true" className="size-3.5 text-sr-gold-ink" />
                  <span className="max-w-[14rem] truncate">{a.label}</span>
                  <span className="rounded-full bg-sr-blush px-2 py-0.5 text-[11.5px] font-bold text-sr-gold-ink">
                    {C.intake.change}
                    <span className="sr-only">: {titles[a.i]}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div key={question} className="motion-safe:animate-sr-from-x [--sr-from:-14px]">
        {question !== 3 ? (
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="contents">
              <span className="mb-1 block text-[12.5px] font-extrabold text-sr-gold-ink">{C.intake.counter(question + 1, 3)}</span>
              <h3 ref={qHeading} tabIndex={-1} className="mb-4 block text-[18px] font-black leading-[1.6] text-sr-mulberry focus:outline-none sm:text-[19px]">
                {titles[question]}
              </h3>
            </legend>
            <ul className={`m-0 grid list-none p-0 ${question === 0 ? 'grid-cols-3 gap-2 sm:grid-cols-4 sm:gap-2.5' : 'gap-2.5 sm:grid-cols-2'}`}>
              {lists[question].map((o) => {
                const key = KEYS[question as 0 | 1 | 2];
                const on = answers[key] === o.value;
                return (
                  <li key={o.value} className={question === 0 && o.value === 'unsure' ? 'col-span-3 sm:col-span-1' : undefined}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => onAnswer(key, o.value)}
                      className={`${CARD} ${on ? ON : OFF} ${question === 0 ? 'min-h-12 items-center justify-center !px-3 !py-2 text-center' : ''} ${o.value === 'unsure' && !on ? 'border-dashed' : ''} ${RING}`}
                    >
                      {question !== 0 && (
                        <span aria-hidden="true" className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-sr-mulberry' : 'border-sr-ink-muted'}`}>
                          <span className={`size-2.5 rounded-full bg-sr-mulberry transition-transform duration-150 motion-reduce:transition-none ${on ? 'scale-100' : 'scale-0'}`} />
                        </span>
                      )}
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className={`font-bold leading-[1.7] text-sr-mulberry-ink ${question === 0 ? 'text-[14.5px]' : 'text-[15px]'}`}>{o.label}</span>
                        {o.detail && <span className="text-[13px] font-medium leading-[1.7] text-sr-ink-muted">{o.detail}</span>}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </fieldset>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <h3>
                <label htmlFor="booking-note" className="text-[17px] font-black leading-[1.6] text-sr-mulberry">
                  {C.intake.noteLabel}
                  <span className="ms-2 text-[12.5px] font-bold text-sr-ink-muted">({C.intake.optional})</span>
                </label>
              </h3>
              <textarea
                ref={noteRef}
                id="booking-note"
                rows={3}
                maxLength={1000}
                value={answers.note}
                onChange={(e) => onNote(e.target.value)}
                aria-describedby="booking-note-hint booking-note-count"
                className="block w-full resize-y rounded-sr-card border-[1.5px] border-sr-control-edge bg-white px-4 py-3 text-[15px] leading-[1.8] text-sr-mulberry-ink transition-colors duration-150 hover:border-sr-mulberry focus-visible:border-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry"
              />
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p id="booking-note-hint" className="text-[12.5px] leading-[1.7] text-sr-ink-muted">
                  {C.intake.noteHint}
                </p>
                <p id="booking-note-count" className="text-[12px] tabular-nums text-sr-ink-muted">
                  {C.intake.noteCount(answers.note.length)}
                </p>
              </div>
            </div>
            <div>
              <button type="button" onClick={onNext} className={PRIMARY}>
                {C.intake.next}
                <span aria-hidden="true">←</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
