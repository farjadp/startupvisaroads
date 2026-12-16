'use client';
// ============================================================================
// Component: components/silk-road/booking/own/SrIntakeStep.tsx
// Step 1, «چند پرسش کوتاه» (spec 19-1 phase 2): three single-tap questions,
// one at a time, then an optional note. Each answer is a button with
// aria-pressed (tap = answer and move on), styled as 07's choice card.
// Answers collect above as small stamps with «تغییر». Focus moves to the
// next question's heading after a tap, never on load.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { Building2, Check, ChevronDown, UserRound } from 'lucide-react';
import { splitRoutes, type Option } from '@/content/fa/booking-options';
import type { Answers, Audience, Question } from '@/lib/booking/flow';
import { CARD, ON, OFF } from '../../SrChoiceCard';
import { RING, PRIMARY } from './ui';
import { useBookingCopy } from './copy';

export type IntakeOptions = {
  route: Option<string>[];
  stage: Option<string>[];
  horizon: Option<string>[];
  horizonTitle: string;
  /** The B2B door's two lists (kind of business, topic). */
  b2bStage: Option<string>[];
  b2bTopic: Option<string>[];
};

const KEYS = ['route', 'stage', 'horizon'] as const;

export default function SrIntakeStep({
  answers,
  question,
  prefilled,
  remembered,
  options,
  onAnswer,
  onAudience,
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
  onAudience: (a: Audience) => void;
  onQuestion: (q: Question) => void;
  onNote: (v: string) => void;
  onNext: () => void;
  /** Bumped by the parent after a user action that should move focus to the open question. */
  focusQuestion: number;
}) {
  const copy = useBookingCopy();
  const C = copy.flow;
  const qHeading = useRef<HTMLHeadingElement>(null);
  const noteRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    if (focusQuestion === 0) return;
    // The note is a field: focus it so the reader can type; a question focuses its heading.
    (noteRef.current ?? qHeading.current)?.focus({ preventScroll: false });
  }, [focusQuestion]);

  const b2b = answers.audience === 'business';
  const titles = b2b ? [C.intake.b2bRoute, C.intake.b2bStage, C.intake.b2bTopic] : [C.intake.route, C.intake.stage, options.horizonTitle];
  const lists = b2b ? [options.route, options.b2bStage, options.b2bTopic] : [options.route, options.stage, options.horizon];
  const doors: { value: Audience; label: string; detail: string; Icon: typeof UserRound }[] = [
    { value: 'person', label: C.intake.doorPerson, detail: C.intake.doorPersonDetail, Icon: UserRound },
    { value: 'business', label: C.intake.doorBusiness, detail: C.intake.doorBusinessDetail, Icon: Building2 },
  ];
  const answered = KEYS.map((k, i) => ({ k, i, label: lists[i].find((o) => o.value === answers[k])?.label })).filter((a) => a.label);

  return (
    <div className="flex flex-col gap-5">
      {/* Two doors (B2B): a founder for themselves, or a business. Switching keeps the destination and note. */}
      <fieldset className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 text-[13.5px] font-black text-sr-mulberry">{C.intake.doorTitle}</legend>
        <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:gap-2.5">
          {doors.map(({ value, label, detail, Icon }) => {
            const on = answers.audience === value;
            return (
              <li key={value}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => onAudience(value)}
                  className={`flex h-full w-full items-start gap-3 rounded-sr-card border-[1.5px] px-3 py-3 text-start transition-colors duration-150 motion-reduce:transition-none sm:px-4 ${
                    on ? 'border-sr-mulberry bg-sr-mulberry text-white' : 'border-sr-control-edge bg-white text-sr-mulberry-ink hover:border-sr-mulberry'
                  } ${RING}`}
                >
                  <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-full ${on ? 'bg-sr-saffron text-sr-mulberry-deep' : 'bg-sr-blush text-sr-gold-ink'}`}>
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[15px] font-black leading-[1.5]">{label}</span>
                    <span className={`text-[12.5px] font-medium leading-[1.6] ${on ? 'text-white/80' : 'text-sr-ink-muted'}`}>{detail}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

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

      <div key={question} className={copy.dir === 'rtl' ? 'motion-safe:animate-sr-from-x [--sr-from:-14px]' : 'motion-safe:animate-sr-from-x [--sr-from:14px]'}>
        {question !== 3 ? (
          <fieldset className="m-0 min-w-0 border-0 p-0">
            <legend className="contents">
              <span className="mb-1 block text-[12.5px] font-extrabold text-sr-gold-ink">{C.intake.counter(question + 1, 3)}</span>
              <h3 ref={qHeading} tabIndex={-1} className="mb-4 block text-[18px] font-black leading-[1.6] text-sr-mulberry focus:outline-none sm:text-[19px]">
                {titles[question]}
              </h3>
            </legend>
            {question === 0 ? (
              <RouteChoices options={lists[0]} value={answers.route} more={C.intake.moreRoutes} moreCount={C.intake.moreRoutesCount} onAnswer={(v) => onAnswer('route', v)} />
            ) : (
              <ul className="m-0 grid list-none gap-2.5 p-0 sm:grid-cols-2">
                {lists[question].map((o) => {
                  const key = KEYS[question as 1 | 2];
                  const on = answers[key] === o.value;
                  return (
                    <li key={o.value}>
                      <button type="button" aria-pressed={on} onClick={() => onAnswer(key, o.value)} className={`${CARD} ${on ? ON : OFF} ${RING}`}>
                        <span aria-hidden="true" className={`mt-1 grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? 'border-sr-mulberry' : 'border-sr-ink-muted'}`}>
                          <span className={`size-2.5 rounded-full bg-sr-mulberry transition-transform duration-150 motion-reduce:transition-none ${on ? 'scale-100' : 'scale-0'}`} />
                        </span>
                        <span className="flex min-w-0 flex-col gap-0.5">
                          <span className="text-[15px] font-bold leading-[1.7] text-sr-mulberry-ink">{o.label}</span>
                          {o.detail && <span className="text-[13px] font-medium leading-[1.7] text-sr-ink-muted">{o.detail}</span>}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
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
                <span aria-hidden="true">{copy.arrowNext}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Destinations (design QA 6): the six most used as cards, the rest folded
 * under «سایر مقصدها» (a native <details>: in the server HTML, keyboard and
 * screen-reader ready), «هنوز نمی‌دانم» as its own dashed card. The fold
 * opens by itself when the chosen route is inside it.
 */
function RouteChoices({
  options,
  value,
  more,
  moreCount,
  onAnswer,
}: {
  options: Option<string>[];
  value: string | undefined;
  more: string;
  moreCount: (n: number) => string;
  onAnswer: (v: string) => void;
}) {
  const { top, rest, unsure } = splitRoutes(options);
  const [open, setOpen] = useState(() => rest.some((o) => o.value === value));
  const card = (o: Option<string>) => {
    const on = value === o.value;
    return (
      <li key={o.value}>
        <button
          type="button"
          aria-pressed={on}
          onClick={() => onAnswer(o.value)}
          className={`${CARD} ${on ? ON : OFF} min-h-12 items-center justify-center !px-3 !py-2 text-center ${o.value === 'unsure' && !on ? 'border-dashed' : ''} ${RING}`}
        >
          <span className="text-[14.5px] font-bold leading-[1.7] text-sr-mulberry-ink">{o.label}</span>
        </button>
      </li>
    );
  };
  return (
    <div className="flex flex-col gap-3">
      <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 sm:gap-2.5">{top.map(card)}</ul>
      {rest.length > 0 && (
        <details open={open} onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)} className="group">
          <summary
            className={`flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-sr-card px-1 text-[14px] font-extrabold text-sr-gold-ink hover:text-sr-mulberry [&::-webkit-details-marker]:hidden ${RING}`}
          >
            <ChevronDown aria-hidden="true" className="size-4 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
            {more}
            <span className="text-[12.5px] font-bold text-sr-ink-muted">({moreCount(rest.length)})</span>
          </summary>
          <ul className="m-0 mt-2 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-3 sm:gap-2.5">{rest.map(card)}</ul>
        </details>
      )}
      <ul className="m-0 grid list-none grid-cols-1 p-0 sm:grid-cols-3">{unsure.map(card)}</ul>
    </div>
  );
}
