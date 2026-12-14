// ============================================================================
// lib/silk-road/quiz-flow.ts
// The website v2 (C04 Silk Road) route finder's state machine and form rules
// (spec design/silk-road/specs/07-assessment.md §5). Pure, so it is tested in
// lib/silk-road/__tests__/quiz-flow.test.ts.
//
// What this file does NOT own: the scoring (lib/fa/path-quiz.ts ›
// recommendPath, called only in `showResult`), the remembered result
// (lib/fa/quiz-memory.ts), the lead source (lib/lead-source.ts) and the two
// server actions. The v1 quiz (components/fa/PathQuiz.tsx) is unchanged;
// the payload helpers below reproduce its form-building line for line, and
// the tests hold them equal.
// ============================================================================
import { recommendPath, type QuizAnswers, type Recommendation } from '@/lib/fa/path-quiz';

/** The seven answer keys, in question order: the same list the server action checks. */
export const QUIZ_KEYS = ['goal', 'team', 'business', 'language', 'capital', 'background', 'horizon'] as const satisfies readonly (keyof QuizAnswers)[];

export type QuizView = 'question' | 'result';

export type QuizState = {
  view: QuizView;
  /** 0-based question index. */
  step: number;
  answers: Partial<QuizAnswers>;
  result: Recommendation | null;
  /** Which side the next question enters from: 1 = forward (from the left in RTL), -1 = back. */
  dir: 1 | -1;
};

export type QuizAction =
  | { type: 'choose'; id: keyof QuizAnswers; value: QuizAnswers[keyof QuizAnswers] }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'jump'; step: number }
  | { type: 'edit' }
  | { type: 'showResult' }
  | { type: 'restart' };

export const QUIZ_TOTAL = QUIZ_KEYS.length;

export const initialQuiz: QuizState = { view: 'question', step: 0, answers: {}, result: null, dir: 1 };

/** Every question answered? */
export function isComplete(answers: Partial<QuizAnswers>): answers is QuizAnswers {
  return QUIZ_KEYS.every((k) => answers[k] !== undefined);
}

/**
 * The reducer. Rules (spec 07 §5 A):
 * - choose never advances;
 * - next needs the open question answered; on the last question it shows the result;
 * - the result comes from recommendPath only, and only with all seven answers;
 * - jump / edit keep every answer; restart clears everything.
 */
export function quizFlow(state: QuizState, action: QuizAction, total: number = QUIZ_TOTAL): QuizState {
  switch (action.type) {
    case 'choose':
      return { ...state, answers: { ...state.answers, [action.id]: action.value } };
    case 'next': {
      if (state.view !== 'question') return state;
      const key = QUIZ_KEYS[state.step];
      if (key === undefined || state.answers[key] === undefined) return state;
      if (state.step < total - 1) return { ...state, step: state.step + 1, dir: 1 };
      return quizFlow(state, { type: 'showResult' }, total);
    }
    case 'prev':
      if (state.view !== 'question' || state.step === 0) return state;
      return { ...state, step: state.step - 1, dir: -1 };
    case 'jump': {
      const step = Math.max(0, Math.min(total - 1, Math.trunc(action.step)));
      const dir = state.view === 'result' || step < state.step ? -1 : 1;
      return { ...state, view: 'question', step, dir };
    }
    case 'edit':
      return { ...state, view: 'question', step: total - 1, dir: -1 };
    case 'showResult':
      if (!isComplete(state.answers)) return state;
      return { ...state, view: 'result', result: recommendPath(state.answers), dir: 1 };
    case 'restart':
      return initialQuiz;
    default:
      return state;
  }
}

/** The "updated result" shortcut shows only when it can do something: all answered, reading a question. */
export function canFastFinish(state: QuizState): boolean {
  return state.view === 'question' && isComplete(state.answers);
}

// ---------------------------------------------------------------------------
// Answer ledger (spec 07 §5: one chip per answered question, in question order)
// ---------------------------------------------------------------------------
type QuestionLike = { id: keyof QuizAnswers; title: string; options: { value: unknown; label: string }[] };

export type LedgerItem = { idx: number; title: string; label: string };

export function ledgerItems(questions: readonly QuestionLike[], answers: Partial<QuizAnswers>): LedgerItem[] {
  const out: LedgerItem[] = [];
  questions.forEach((q, idx) => {
    const v = answers[q.id];
    if (v === undefined) return;
    const o = q.options.find((x) => x.value === v);
    if (o) out.push({ idx, title: q.title, label: o.label });
  });
  return out;
}

// ---------------------------------------------------------------------------
// Route rings (spec 07 §8): how far the gold path is drawn, 0–1
// ---------------------------------------------------------------------------
export function ringProgress(state: Pick<QuizState, 'view' | 'step' | 'result'>, count: number): number {
  if (count <= 1) return 1;
  if (state.view === 'result') {
    // «هنوز زود است» stops one ring short (spec 07 §12.3).
    return state.result?.path === 'too-early' ? (count - 2) / (count - 1) : 1;
  }
  return Math.max(0, Math.min(1, state.step / (count - 1)));
}

// ---------------------------------------------------------------------------
// Lead forms: the client checks mirror the server actions exactly
// ---------------------------------------------------------------------------

/** The email test both server actions use (which-path/actions.ts, usa/assessment/actions.ts). */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type WhichPathLeadErrors = { name?: 'required'; contact?: 'required' | 'email' };

/** sendWhichPathLead: `name && (emailOk || telegram)` after trim and the same length caps. */
export function validateWhichPathLead(input: { name: string; email: string; telegram: string }): WhichPathLeadErrors {
  const name = input.name.trim().slice(0, 200);
  const email = input.email.trim().slice(0, 200);
  const telegram = input.telegram.trim().slice(0, 100);
  const errors: WhichPathLeadErrors = {};
  if (!name) errors.name = 'required';
  if (!EMAIL_RE.test(email) && !telegram) errors.contact = email ? 'email' : 'required';
  return errors;
}

export type UsaLeadErrors = { name?: 'required'; email?: 'required' | 'email' };

/** sendUsaAssessment: `name` and a valid email, after trim and the same length caps. */
export function validateUsaLead(input: { name: string; email: string }): UsaLeadErrors {
  const name = input.name.trim().slice(0, 200);
  const email = input.email.trim().slice(0, 200);
  const errors: UsaLeadErrors = {};
  if (!name) errors.name = 'required';
  if (!EMAIL_RE.test(email)) errors.email = email ? 'email' : 'required';
  return errors;
}

export const hasErrors = (e: object): boolean => Object.values(e).some(Boolean);

/**
 * What PathQuiz.submitLead does to the form before the action, unchanged:
 * every answer under its own key, then the on-site source (?from=&route=).
 * Returns the source for trackLead.
 */
export function prepareWhichPathLead<S>(form: FormData, answers: Partial<QuizAnswers>, attachSource: (f: FormData) => S): S {
  for (const [k, v] of Object.entries(answers)) form.set(k, String(v));
  return attachSource(form);
}

/**
 * One submission: call the action, track only on success, report the state.
 * The action and the tracker are injected so the tests can mock them; the
 * components pass the real sendWhichPathLead / sendUsaAssessment and trackLead.
 */
export async function runLead<R extends { success: boolean; eventId?: string }>(
  form: FormData,
  send: (f: FormData) => Promise<R>,
  onSuccess: (r: R) => void,
): Promise<{ state: 'done' | 'error'; result: R }> {
  const result = await send(form);
  if (result.success) onSuccess(result);
  return { state: result.success ? 'done' : 'error', result };
}
