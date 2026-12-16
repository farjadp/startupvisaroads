import { describe, expect, it } from 'vitest';
import { bookingHrefFromQuiz, canAdvance, flowReducer, initialFlow, prefillFromQuery, routeFromHref, type FlowAction, type FlowState } from '../flow';

const run = (s: FlowState, ...actions: FlowAction[]) => actions.reduce(flowReducer, s);

describe('booking flow reducer', () => {
  it('single tap answers and moves to the next question, then the note', () => {
    let s = initialFlow();
    expect(s.step).toBe(0);
    expect(s.question).toBe(0);
    s = run(s, { type: 'answer', key: 'route', value: 'finland' });
    expect(s.question).toBe(1);
    s = run(s, { type: 'answer', key: 'stage', value: 'mvp' });
    expect(s.question).toBe(2);
    s = run(s, { type: 'answer', key: 'horizon', value: 'medium' });
    expect(s.question).toBe(3);
    expect(canAdvance(s)).toBe(true);
  });

  it('ignores answers that are not on the list', () => {
    const s = run(initialFlow(), { type: 'answer', key: 'route', value: 'mars' });
    expect(s.answers.route).toBeUndefined();
    expect(s.question).toBe(0);
  });

  it('changing an earlier answer goes on to the next unanswered one', () => {
    let s = run(initialFlow(), { type: 'answer', key: 'route', value: 'finland' }, { type: 'answer', key: 'stage', value: 'mvp' }, { type: 'answer', key: 'horizon', value: 'long' });
    s = run(s, { type: 'question', q: 0 }, { type: 'answer', key: 'route', value: 'denmark' });
    expect(s.answers.route).toBe('denmark');
    expect(s.question).toBe(3);
  });

  it('cannot skip ahead: questions, steps and next are gated', () => {
    let s = initialFlow();
    expect(run(s, { type: 'question', q: 2 }).question).toBe(0);
    expect(run(s, { type: 'next' }).step).toBe(0);
    expect(run(s, { type: 'go', step: 2 }).step).toBe(0);
    s = run(s, { type: 'answer', key: 'route', value: 'italy' }, { type: 'answer', key: 'stage', value: 'idea' }, { type: 'answer', key: 'horizon', value: 'urgent' }, { type: 'next' });
    expect(s.step).toBe(1);
    expect(run(s, { type: 'next' }).step).toBe(1); // no slot yet
    s = run(s, { type: 'day', day: '2026-12-16' }, { type: 'slot', start: '2026-12-16T14:00:00.000Z' }, { type: 'next' });
    expect(s.step).toBe(2);
    expect(s.maxVisited).toBe(2);
    // Back to questions, then the rail can jump forward again to what was reached.
    s = run(s, { type: 'go', step: 0 }, { type: 'go', step: 2 });
    expect(s.step).toBe(2);
    expect(run(s, { type: 'go', step: 3 }).step).toBe(2);
  });

  it('a new day clears the slot; a new zone keeps it (same instant)', () => {
    let s = run(initialFlow(), { type: 'day', day: '2026-12-16' }, { type: 'slot', start: '2026-12-16T14:00:00.000Z' });
    expect(run(s, { type: 'zone', tz: 'Europe/Helsinki' }).start).toBe('2026-12-16T14:00:00.000Z');
    // 21:00 Toronto on the 16th is 05:30 on the 17th in Tehran: the day follows the slot.
    const late = run(initialFlow(), { type: 'day', day: '2026-12-16' }, { type: 'slot', start: '2026-12-17T02:00:00.000Z' }, { type: 'zone', tz: 'Asia/Tehran' });
    expect(late.day).toBe('2026-12-17');
    expect(late.start).toBe('2026-12-17T02:00:00.000Z');
    s = run(s, { type: 'day', day: '2026-12-17' });
    expect(s.start).toBeNull();
  });

  it('a taken slot sends the reader back to time with the slot cleared', () => {
    const s = run(
      initialFlow({ route: 'finland', stage: 'mvp', horizon: 'medium' }),
      { type: 'slot', start: '2026-12-16T14:00:00.000Z' },
      { type: 'next' },
      { type: 'next' },
      { type: 'taken' },
    );
    expect(s.step).toBe(1);
    expect(s.start).toBeNull();
    expect(s.maxVisited).toBe(3);
  });

  it('restart keeps the zone and the three answers, and opens the time step (design QA 12)', () => {
    let s = run(initialFlow({ route: 'finland', stage: 'mvp', horizon: 'medium' }), { type: 'zone', tz: 'Asia/Tehran' }, { type: 'note', value: 'x' });
    s = run(s, { type: 'slot', start: '2027-01-04T14:00:00.000Z' }, { type: 'details', patch: { name: 'سارا' } }, { type: 'done' }, { type: 'restart' });
    expect(s.view).toBe('flow');
    expect(s.step).toBe(1);
    expect(s.answers).toEqual({ audience: 'person', route: 'finland', stage: 'mvp', horizon: 'medium', note: '' });
    expect(s.prefilled).toBe(false);
    expect(s.start).toBeNull();
    expect(s.details.name).toBe('');
    expect(s.tz).toBe('Asia/Tehran');
  });

  it('restart with no answers starts at the questions', () => {
    const s = run(initialFlow(), { type: 'restart' });
    expect(s.step).toBe(0);
  });
});

describe('prefill from /fa/which-path', () => {
  it('skips the questions when all three answers arrive', () => {
    const s = initialFlow(prefillFromQuery(new URLSearchParams('path=atlantic&stage=revenue&horizon=urgent')));
    expect(s.answers).toMatchObject({ route: 'canada', stage: 'revenue', horizon: 'urgent' });
    expect(s.step).toBe(1);
    expect(s.prefilled).toBe(true);
  });

  it('takes what is valid and ignores the rest', () => {
    expect(prefillFromQuery(new URLSearchParams('route=estonia&stage=rich&horizon=soon'))).toEqual({ route: 'estonia' });
    expect(prefillFromQuery(new URLSearchParams('path=eb2niw'))).toEqual({ route: 'usa' });
    expect(prefillFromQuery(new URLSearchParams(''))).toEqual({});
  });

  it('reads the remembered quiz result by its guide path', () => {
    expect(routeFromHref('/europe/netherlands')).toBe('netherlands');
    expect(routeFromHref('/turkey-tech-visa')).toBe('turkey');
    expect(routeFromHref('/blog')).toBeUndefined();
  });

  it('builds the link the quiz result can use', () => {
    expect(bookingHrefFromQuiz('finland', { business: 'mvp', horizon: 'medium' })).toBe('/book-meeting?path=finland&stage=mvp&horizon=medium');
    expect(bookingHrefFromQuiz('nowhere', {})).toBe('/book-meeting');
  });
});

describe('keepKeyAfter (design QA blocker 1)', () => {
  it('a server failure starts a new attempt; a thrown request or a lost calendar answer keeps the key', async () => {
    const { keepKeyAfter } = await import('../flow');
    expect(keepKeyAfter('failed')).toBe(false);
    expect(keepKeyAfter('taken')).toBe(false);
    expect(keepKeyAfter('rate')).toBe(false);
    expect(keepKeyAfter('threw')).toBe(true);
    expect(keepKeyAfter('pending')).toBe(true);
  });
});

describe('step in the URL (design QA 5)', () => {
  it('reads and writes ?step= counting from 1, keeping other parameters', async () => {
    const { stepFromSearch, searchWithStep } = await import('../flow');
    expect(stepFromSearch('?step=3&route=finland')).toBe(2);
    expect(stepFromSearch('?step=9')).toBeNull();
    expect(stepFromSearch('')).toBeNull();
    expect(searchWithStep('?route=finland', 1)).toBe('?route=finland&step=2');
    expect(searchWithStep('?step=4&route=finland', 0)).toBe('?step=1&route=finland');
  });

  it('a deep link to a step not reached falls back to the furthest reached', async () => {
    const { reachableStep, initialFlow } = await import('../flow');
    expect(reachableStep(initialFlow(), 3)).toBe(0);
    expect(reachableStep(initialFlow({ route: 'finland', stage: 'mvp', horizon: 'medium' }), 3)).toBe(1);
    expect(reachableStep(initialFlow(), null)).toBe(0);
  });
});

describe('step 1 destinations (design QA 6)', () => {
  it('six first, the rest folded, «not yet» apart; nothing dropped', async () => {
    const { ROUTE_OPTIONS, splitRoutes } = await import('@/content/fa/booking-options');
    const { top, rest, unsure } = splitRoutes(ROUTE_OPTIONS);
    expect(top).toHaveLength(6);
    expect(unsure.map((o) => o.value)).toEqual(['unsure']);
    expect([...top, ...rest, ...unsure].map((o) => o.value).sort()).toEqual(ROUTE_OPTIONS.map((o) => o.value).sort());
    expect(rest.map((o) => o.value)).toContain('israel');
  });
});

describe('one week at a time (design QA 7)', () => {
  it('lays days out Saturday first and finds the week of a day', async () => {
    const { weekRows, rowOf, addDays } = await import('../time');
    // 2026-12-14 is a Monday → column 2 (Sat 0, Sun 1, Mon 2).
    const days = Array.from({ length: 21 }, (_, i) => addDays('2026-12-14', i));
    const rows = weekRows(days);
    expect(rows[0].slice(0, 3)).toEqual([null, null, '2026-12-14']);
    expect(rows.every((r) => r.length === 7)).toBe(true);
    expect(rows.flat().filter(Boolean)).toEqual(days);
    expect(rowOf(rows, '2026-12-19')).toBe(1); // Saturday starts week 2
    expect(rowOf(rows, '2026-12-18')).toBe(0);
    expect(rowOf(rows, null)).toBe(0);
  });
});

describe('quiz hand-off (design QA 14)', () => {
  it('every quiz result maps to a destination and survives the round trip', () => {
    const ids = ['finland', 'denmark', 'netherlands', 'estonia', 'italy', 'turkey', 'atlantic', 'eb2niw', 'too-early'] as const;
    for (const id of ids) {
      const href = bookingHrefFromQuiz(id, { business: 'revenue', horizon: 'urgent' });
      const got = prefillFromQuery(new URLSearchParams(href.split('?')[1]));
      expect(got.route, id).toBeDefined();
      expect(got).toMatchObject({ stage: 'revenue', horizon: 'urgent' });
    }
  });
});

describe('paging weeks re-picks the day (re-gate minor 3)', () => {
  it('first day with free time in the new week, else its first day', async () => {
    const { dayForWeek } = await import('../time');
    const row = [null, null, '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18'];
    expect(dayForWeek(row, (k) => (k === '2026-12-16' ? 3 : 0))).toBe('2026-12-16');
    expect(dayForWeek(row, () => 0)).toBe('2026-12-14');
    expect(dayForWeek([], () => 0)).toBeNull();
  });
});
