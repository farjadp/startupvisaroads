import { describe, it, expect } from 'vitest';
import { finderFlow, finderLedger, initialFinder, isComplete, toAnswers, type FinderAction, type FinderState } from '@/lib/silk-road/finder-flow';
import { QUESTIONS_FOR, SKIP } from '@/lib/fa/route-finder';

const play = (actions: FinderAction[], s: FinderState = initialFinder) => actions.reduce(finderFlow, s);

describe('finder flow', () => {
  it('stage 1 cannot be skipped or passed unanswered', () => {
    expect(play([{ type: 'skip' }])).toBe(initialFinder);
    expect(play([{ type: 'next' }])).toBe(initialFinder);
    expect(play([{ type: 'choose', value: 'student' }]).step).toBe(0);
  });

  it('walks the persona’s questions, skip records SKIP and moves on, the last step shows the result', () => {
    let s = play([{ type: 'choose', value: 'student' }, { type: 'next' }]);
    expect(s.step).toBe(1);
    s = play([{ type: 'skip' }], s);
    expect(s.answers.citizenship).toBe(SKIP);
    for (let i = 0; i < QUESTIONS_FOR.student.length - 1; i++) s = play([{ type: 'choose', value: 'x' }, { type: 'next' }], s);
    expect(s.view).toBe('question');
    s = play([{ type: 'skip' }], s); // priority
    expect(s.view).toBe('result');
    expect(isComplete(s)).toBe(true);
    expect(toAnswers(s).priority).toBe(SKIP);
  });

  it('prev, jump and edit keep answers; restart clears them', () => {
    let s = play([{ type: 'choose', value: 'founder' }, { type: 'next' }, { type: 'choose', value: 'ir' }, { type: 'next' }]);
    s = play([{ type: 'prev' }], s);
    expect(s.step).toBe(1);
    expect(s.answers.citizenship).toBe('ir');
    s = play([{ type: 'jump', step: 99 }], s);
    expect(s.step).toBe(QUESTIONS_FOR.founder.length + 1);
    expect(play([{ type: 'restart' }], s)).toEqual(initialFinder);
  });

  it('the result needs every step answered or skipped', () => {
    const s = play([{ type: 'choose', value: 'founder' }, { type: 'showResult' }]);
    expect(s.view).toBe('question');
  });

  it('the ledger lists answered steps in order', () => {
    const s = play([{ type: 'choose', value: 'founder' }, { type: 'next' }, { type: 'skip' }]);
    expect(finderLedger(s)).toEqual([
      { idx: 0, id: 'persona', value: 'founder' },
      { idx: 1, id: 'citizenship', value: SKIP },
    ]);
  });
});

describe('finder lead fields and household size', () => {
  it('round-trips through the server parser', async () => {
    const { parseFinderForm } = await import('@/lib/fa/route-finder');
    const { finderFormFields, householdSizeOf } = await import('@/lib/silk-road/finder-flow');
    const s: FinderState = { ...initialFinder, persona: 'founder', answers: { citizenship: 'ir', household: 'spouse2', english: SKIP }, priority: 'speed' };
    const f = new Map(finderFormFields(s));
    expect(f.get('finder')).toBe('v2');
    expect(parseFinderForm((k) => f.get(k) ?? '')).toEqual({ persona: 'founder', answers: { citizenship: 'ir', household: 'spouse2', english: SKIP }, priority: 'speed' });
    expect(householdSizeOf(s)).toBe(4);
    expect(householdSizeOf({ ...s, answers: { household: 'parent1' } })).toBe(2);
    expect(householdSizeOf({ ...s, answers: { household: SKIP } })).toBe(1);
  });
});
