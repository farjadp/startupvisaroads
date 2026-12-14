import { describe, it, expect, vi } from 'vitest';
import { recommendPath, type QuizAnswers } from '@/lib/fa/path-quiz';
import { questions } from '@/content/fa/which-path';
import {
  QUIZ_KEYS,
  canFastFinish,
  initialQuiz,
  isComplete,
  ledgerItems,
  prepareWhichPathLead,
  quizFlow,
  ringProgress,
  runLead,
  validateUsaLead,
  validateWhichPathLead,
  type QuizState,
} from '@/lib/silk-road/quiz-flow';

const full: QuizAnswers = {
  goal: 'residency',
  team: 'team',
  business: 'revenue',
  language: 'high',
  capital: '50to200',
  background: 'professional',
  horizon: 'medium',
};

/** Answer every question through the reducer, as a reader would. */
function walk(a: QuizAnswers): QuizState {
  let s = initialQuiz;
  for (const k of QUIZ_KEYS) {
    s = quizFlow(s, { type: 'choose', id: k, value: a[k] });
    s = quizFlow(s, { type: 'next' });
  }
  return s;
}

/** Every combination of the seven answers (3·2·4·3·4·3·3 = 2,592). */
function* everyAnswer(): Generator<QuizAnswers> {
  const opts = questions.map((q) => q.options.map((o) => o.value));
  const idx = opts.map(() => 0);
  for (;;) {
    yield Object.fromEntries(questions.map((q, i) => [q.id, opts[i][idx[i]]])) as QuizAnswers;
    let i = idx.length - 1;
    while (i >= 0 && ++idx[i] === opts[i].length) idx[i--] = 0;
    if (i < 0) return;
  }
}

describe('quiz flow keys match the live content and the server action', () => {
  it('has the seven live question ids in order', () => {
    expect(questions.map((q) => q.id)).toEqual([...QUIZ_KEYS]);
  });
});

describe('quizFlow reducer', () => {
  it('starts on question 1 with nothing chosen', () => {
    expect(initialQuiz).toMatchObject({ view: 'question', step: 0, answers: {}, result: null });
  });

  it('choose never advances; next needs an answer', () => {
    let s = quizFlow(initialQuiz, { type: 'next' });
    expect(s.step).toBe(0);
    s = quizFlow(s, { type: 'choose', id: 'goal', value: 'growth' });
    expect(s.step).toBe(0);
    expect(s.answers.goal).toBe('growth');
    s = quizFlow(s, { type: 'next' });
    expect(s).toMatchObject({ step: 1, dir: 1 });
  });

  it('prev goes back and stops at the first question', () => {
    let s = quizFlow(initialQuiz, { type: 'prev' });
    expect(s.step).toBe(0);
    s = quizFlow(quizFlow(s, { type: 'choose', id: 'goal', value: 'family' }), { type: 'next' });
    s = quizFlow(s, { type: 'prev' });
    expect(s).toMatchObject({ step: 0, dir: -1 });
    expect(s.answers.goal).toBe('family');
  });

  it('shows the result after the seventh next, scored only by recommendPath', () => {
    const s = walk(full);
    expect(s.view).toBe('result');
    expect(s.result).toEqual(recommendPath(full));
  });

  it('scores every one of the 2,592 answer sets exactly like recommendPath (v1 unchanged)', () => {
    let n = 0;
    for (const a of everyAnswer()) {
      expect(walk(a).result).toEqual(recommendPath(a));
      n++;
    }
    expect(n).toBe(2592);
  });

  it('will not show a result with a missing answer', () => {
    const s = quizFlow({ ...initialQuiz, answers: { goal: 'growth' } }, { type: 'showResult' });
    expect(s.view).toBe('question');
    expect(s.result).toBeNull();
  });

  it('jump and edit keep every answer', () => {
    const done = walk(full);
    const j = quizFlow(done, { type: 'jump', step: 2 });
    expect(j).toMatchObject({ view: 'question', step: 2, dir: -1 });
    expect(j.answers).toEqual(full);
    const e = quizFlow(done, { type: 'edit' });
    expect(e).toMatchObject({ view: 'question', step: 6 });
    expect(e.answers).toEqual(full);
    expect(quizFlow(done, { type: 'jump', step: 99 }).step).toBe(6);
    expect(quizFlow(done, { type: 'jump', step: -3 }).step).toBe(0);
  });

  it('fast-finish is offered only on a question with all seven answered, and re-scores the edit', () => {
    expect(canFastFinish(initialQuiz)).toBe(false);
    const done = walk(full);
    expect(canFastFinish(done)).toBe(false);
    let s = quizFlow(done, { type: 'jump', step: 1 });
    expect(canFastFinish(s)).toBe(true);
    s = quizFlow(s, { type: 'choose', id: 'team', value: 'solo' });
    s = quizFlow(s, { type: 'showResult' });
    expect(s.result).toEqual(recommendPath({ ...full, team: 'solo' }));
  });

  it('restart clears everything', () => {
    expect(quizFlow(walk(full), { type: 'restart' })).toEqual(initialQuiz);
  });

  it('isComplete needs all seven', () => {
    expect(isComplete(full)).toBe(true);
    const { horizon: _h, ...six } = full;
    expect(isComplete(six)).toBe(false);
  });
});

describe('ledger and rings', () => {
  it('lists answered questions in question order with the live option label', () => {
    const items = ledgerItems(questions, { team: 'solo', goal: 'growth' });
    expect(items.map((i) => i.idx)).toEqual([0, 1]);
    expect(items[0].label).toBe(questions[0].options.find((o) => o.value === 'growth')!.label);
    expect(items[1].title).toBe(questions[1].title);
  });

  it('draws the path to the open question, in full on a result, one ring short for too-early', () => {
    expect(ringProgress({ view: 'question', step: 0, result: null }, 7)).toBe(0);
    expect(ringProgress({ view: 'question', step: 3, result: null }, 7)).toBe(0.5);
    const r = walk(full);
    expect(ringProgress(r, 7)).toBe(1);
    const early = walk({ ...full, business: 'none', background: 'none' });
    expect(early.result?.path).toBe('too-early');
    expect(ringProgress(early, 7)).toBeCloseTo(5 / 6);
  });
});

describe('lead validation mirrors the server actions', () => {
  it('which-path: name and (valid email or telegram)', () => {
    expect(validateWhichPathLead({ name: ' ', email: '', telegram: '' })).toEqual({ name: 'required', contact: 'required' });
    expect(validateWhichPathLead({ name: 'Ali', email: 'ali@x.io', telegram: '' })).toEqual({});
    expect(validateWhichPathLead({ name: 'Ali', email: '', telegram: '@ali' })).toEqual({});
    expect(validateWhichPathLead({ name: 'Ali', email: 'nope', telegram: '' })).toEqual({ contact: 'email' });
    // The server accepts a bad email when a Telegram id is given; so does the client.
    expect(validateWhichPathLead({ name: 'Ali', email: 'nope', telegram: '@ali' })).toEqual({});
  });

  it('usa: name and a valid email', () => {
    expect(validateUsaLead({ name: '', email: '' })).toEqual({ name: 'required', email: 'required' });
    expect(validateUsaLead({ name: 'Sara', email: 'sara@' })).toEqual({ email: 'email' });
    expect(validateUsaLead({ name: 'Sara', email: 'sara@x.ca' })).toEqual({});
  });
});

describe('which-path lead payload: v2 equals v1', () => {
  /** components/fa/PathQuiz.tsx › submitLead, copied verbatim (the v1 file is not changed). */
  function v1(form: FormData, answers: Partial<QuizAnswers>, attach: (f: FormData) => unknown) {
    for (const [k, v] of Object.entries(answers)) form.set(k, String(v));
    return attach(form);
  }
  const attach = (f: FormData) => {
    f.set('src_from', 'pricing');
    f.set('src_route', 'finland');
    return { from: 'pricing', route: 'finland' };
  };
  const fields = () => {
    const f = new FormData();
    f.set('name', 'Ali');
    f.set('email', 'ali@x.io');
    f.set('telegram', '@ali');
    return f;
  };

  it('builds the same entries in the same order', () => {
    const a = fields();
    const b = fields();
    const sa = v1(a, full, attach);
    const sb = prepareWhichPathLead(b, full, attach);
    expect([...b.entries()]).toEqual([...a.entries()]);
    expect(sb).toEqual(sa);
    expect([...b.keys()]).toEqual(['name', 'email', 'telegram', ...QUIZ_KEYS, 'src_from', 'src_route']);
  });
});

describe('runLead with a mocked action', () => {
  it('tracks only on success', async () => {
    const track = vi.fn();
    const ok = vi.fn(async () => ({ success: true, message: 'ok', eventId: 'e1' }));
    expect((await runLead(new FormData(), ok, track)).state).toBe('done');
    expect(track).toHaveBeenCalledWith({ success: true, message: 'ok', eventId: 'e1' });

    track.mockClear();
    const fail = vi.fn(async () => ({ success: false, message: 'config' }));
    expect((await runLead(new FormData(), fail, track)).state).toBe('error');
    expect(track).not.toHaveBeenCalled();
  });
});
