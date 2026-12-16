// The B2B door (Dec 2026): a business, firm or partner books in the same flow.
// Its two answers live in the stage and horizon columns (b2b-* keys), so no
// migration; the server refuses a mix of the two doors; the team alert says B2B.
import { describe, expect, it } from 'vitest';
import { flowReducer, initialFlow, prefillFromQuery, bookingHrefFromQuiz } from '../flow';
import { intakeSchema, isBusinessKey } from '../schema';
import { teamNotice } from '../notify';
import type { BookingRow } from '../store';

describe('B2B door in the flow', () => {
  it('starts on the founder door; switching clears the two door answers and keeps route and note', () => {
    let s = initialFlow({ route: 'finland', stage: 'mvp', horizon: 'medium' });
    expect(s.answers.audience).toBe('person');
    s = flowReducer(s, { type: 'note', value: 'hi' });
    s = flowReducer(s, { type: 'audience', value: 'business' });
    expect(s.answers).toMatchObject({ audience: 'business', route: 'finland', stage: undefined, horizon: undefined, note: 'hi' });
    expect(s.step).toBe(0);
    expect(s.question).toBe(1);
  });

  it('accepts only the open door’s answers', () => {
    let s = flowReducer(initialFlow(), { type: 'audience', value: 'business' });
    s = flowReducer(s, { type: 'answer', key: 'stage', value: 'mvp' });
    expect(s.answers.stage).toBeUndefined();
    s = flowReducer(s, { type: 'answer', key: 'stage', value: 'b2b-agency' });
    s = flowReducer(s, { type: 'answer', key: 'horizon', value: 'b2b-partner' });
    expect(s.answers).toMatchObject({ stage: 'b2b-agency', horizon: 'b2b-partner' });
    let p = initialFlow();
    p = flowReducer(p, { type: 'answer', key: 'stage', value: 'b2b-agency' });
    expect(p.answers.stage).toBeUndefined();
  });

  it('?for=business opens the B2B door; the quiz link never carries B2B keys', () => {
    expect(prefillFromQuery(new URLSearchParams('for=business&stage=b2b-company'))).toEqual({ audience: 'business', stage: 'b2b-company' });
    expect(prefillFromQuery(new URLSearchParams('stage=b2b-company'))).toEqual({});
    expect(bookingHrefFromQuiz('finland', { business: 'b2b-company' })).toBe('/book-meeting?path=finland');
  });
});

describe('B2B on the server', () => {
  it('refuses a stage from one door with a horizon from the other', () => {
    expect(intakeSchema.safeParse({ route: 'canada', stage: 'b2b-advisor', horizon: 'b2b-clients' }).success).toBe(true);
    expect(intakeSchema.safeParse({ route: 'canada', stage: 'mvp', horizon: 'medium' }).success).toBe(true);
    expect(intakeSchema.safeParse({ route: 'canada', stage: 'b2b-advisor', horizon: 'medium' }).success).toBe(false);
    expect(intakeSchema.safeParse({ route: 'canada', stage: 'mvp', horizon: 'b2b-team' }).success).toBe(false);
    expect(isBusinessKey('b2b-other')).toBe(true);
    expect(isBusinessKey('investor')).toBe(false);
  });

  it('the team alert marks B2B and names the kind of business and topic', () => {
    const row = {
      ref: 'VR-AB12', name: 'Sara Ahmadi', startsAt: new Date('2026-12-18T16:00:00Z'), inviteeTz: 'America/Toronto', locale: 'fa',
      route: 'canada', stage: 'b2b-advisor', horizon: 'b2b-partner', note: '', meetUrl: null, telegramChatId: null,
    } as unknown as BookingRow;
    const text = teamNotice(row, 'booked', 'https://visaroads.com');
    expect(text).toContain('🏢 B2B');
    expect(text).toContain('مشاور مهاجرت یا وکیل');
    expect(text).toContain('همکاری و ارجاع مشتری');
    const person = teamNotice({ ...row, stage: 'mvp', horizon: 'medium' } as BookingRow, 'booked', 'https://visaroads.com');
    expect(person).not.toContain('B2B');
  });
});
