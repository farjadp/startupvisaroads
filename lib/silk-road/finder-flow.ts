// ============================================================================
// lib/silk-road/finder-flow.ts
// The v2 route finder's state machine (/fa/which-path, template 07). Pure,
// tested in lib/silk-road/__tests__/finder-flow.test.ts. The steps come from
// lib/fa/route-finder.ts stepsFor(persona): stage 1 (persona, required),
// the persona's stage-2 questions and the priority (both skippable).
// ============================================================================
import { SKIP, stepsFor, type FinderAnswers, type Persona, type Priority, type QuestionId, type StepId } from '@/lib/fa/route-finder';

export type FinderState = {
  view: 'question' | 'result';
  /** 0-based index into stepsFor(persona). */
  step: number;
  persona?: Persona;
  answers: Partial<Record<QuestionId, string>>;
  priority?: Priority | typeof SKIP;
  /** Which side the next view enters from: 1 = forward, -1 = back. */
  dir: 1 | -1;
};

export type FinderAction =
  | { type: 'choose'; value: string }
  | { type: 'skip' }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'jump'; step: number }
  | { type: 'edit' }
  | { type: 'showResult' }
  | { type: 'restart' };

export const initialFinder: FinderState = { view: 'question', step: 0, answers: {}, dir: 1 };

export const stepsOf = (s: Pick<FinderState, 'persona'>): StepId[] => stepsFor(s.persona);

/** The value held for a step, or undefined when it has not been answered (skip counts as answered). */
export function valueAt(s: FinderState, id: StepId): string | undefined {
  if (id === 'persona') return s.persona;
  if (id === 'priority') return s.priority;
  return s.answers[id];
}

/** All steps answered or skipped: the result may be shown. */
export function isComplete(s: FinderState): boolean {
  return !!s.persona && stepsOf(s).every((id) => valueAt(s, id) !== undefined);
}

export const toAnswers = (s: FinderState): FinderAnswers => ({ persona: s.persona, answers: s.answers, ...(s.priority ? { priority: s.priority } : {}) });

function set(s: FinderState, id: StepId, value: string): FinderState {
  if (id === 'persona') return { ...s, persona: value as Persona };
  if (id === 'priority') return { ...s, priority: value as Priority | typeof SKIP };
  return { ...s, answers: { ...s.answers, [id]: value } };
}

function advance(s: FinderState): FinderState {
  const steps = stepsOf(s);
  if (s.step < steps.length - 1) return { ...s, step: s.step + 1, dir: 1 };
  return finderFlow(s, { type: 'showResult' });
}

/**
 * Rules: choose never advances; next needs the open step answered; skip is
 * refused on stage 1 (the persona decides everything after it); the last
 * step's next shows the result; jump / edit keep every answer; changing the
 * persona keeps the shared answers (passport, family, English) and the
 * questions it no longer asks are ignored by toProfile.
 */
export function finderFlow(s: FinderState, a: FinderAction): FinderState {
  const steps = stepsOf(s);
  const id = steps[s.step];
  switch (a.type) {
    case 'choose':
      if (s.view !== 'question' || id === undefined) return s;
      return set(s, id, a.value);
    case 'skip':
      if (s.view !== 'question' || id === undefined || id === 'persona') return s;
      return advance(set(s, id, SKIP));
    case 'next':
      if (s.view !== 'question' || id === undefined || valueAt(s, id) === undefined) return s;
      return advance(s);
    case 'prev':
      if (s.view !== 'question' || s.step === 0) return s;
      return { ...s, step: s.step - 1, dir: -1 };
    case 'jump': {
      const step = Math.max(0, Math.min(steps.length - 1, Math.trunc(a.step)));
      return { ...s, view: 'question', step, dir: s.view === 'result' || step < s.step ? -1 : 1 };
    }
    case 'edit':
      return { ...s, view: 'question', step: steps.length - 1, dir: -1 };
    case 'showResult':
      if (!isComplete(s)) return s;
      return { ...s, view: 'result', dir: 1 };
    case 'restart':
      return initialFinder;
    default:
      return s;
  }
}

export type FinderLedgerItem = { idx: number; id: StepId; value: string };

/** One chip per answered step, in step order. */
export function finderLedger(s: FinderState): FinderLedgerItem[] {
  return stepsOf(s).flatMap((id, idx) => {
    const value = valueAt(s, id);
    return value === undefined ? [] : [{ idx, id, value }];
  });
}

/** The lead form's answer fields (the server reads them with parseFinderForm). */
export function finderFormFields(s: FinderState): [string, string][] {
  const out: [string, string][] = [['finder', 'v2']];
  if (s.persona) out.push(['persona', s.persona]);
  for (const [k, v] of Object.entries(s.answers)) if (v !== undefined) out.push([`fq_${k}`, v]);
  if (s.priority) out.push(['priority', s.priority]);
  return out;
}

/** People moving: the reader plus spouse and children, from the household answer (1 when skipped). */
export function householdSizeOf(s: FinderState): number {
  const v = s.answers.household;
  if (!v || v === SKIP || v === 'solo') return 1;
  if (v === 'spouse') return 2;
  const m = /^(spouse|parent)(\d)$/.exec(v);
  return m ? (m[1] === 'spouse' ? 2 : 1) + Number(m[2]) : 1;
}
