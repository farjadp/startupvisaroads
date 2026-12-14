// Server-renders components/silk-road/SrStepRail (no DOM needed).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import SrStepRail from '@/components/silk-road/SrStepRail';
import { flow as C } from '@/content/fa/booking';

const html = (current: number, maxVisited: number) =>
  renderToStaticMarkup(
    createElement(SrStepRail, { label: C.railLabel, steps: C.steps, short: C.stepShort, current, maxVisited, onJump: () => {}, lockedHint: C.railLocked, doneLabel: C.stepDone, stepN: C.stepN }),
  );

describe('SrStepRail (design QA 8)', () => {
  it('renders the vertical rail with «گام n» kickers and the compact strip', () => {
    const h = html(1, 1);
    for (let i = 1; i <= 4; i++) expect(h).toContain(C.stepN(i));
    expect(h.match(/<nav /g)).toHaveLength(2);
    expect(h.match(/aria-current="step"/g)).toHaveLength(2);
  });

  it('steps not reached are aria-disabled, never disabled', () => {
    const h = html(1, 1);
    expect(h).not.toMatch(/ disabled=""/);
    expect(h.match(/aria-disabled="true"/g)).toHaveLength(4);
  });
});

describe('manage pass (design QA 9)', () => {
  it('the stub bars come from the reference and carry no text', async () => {
    const { RefBars } = await import('@/components/silk-road/booking/own/SrBookingConfirmed');
    const h = renderToStaticMarkup(createElement(RefBars, { value: 'VR-AB12-CD34' }));
    expect(h.match(/<span class="bg-white\/80/g)).toHaveLength(10);
    expect(h).toContain('aria-hidden="true"');
    expect(h).not.toContain('VR');
  });
});

describe('confirmed pass (re-gate blocker)', () => {
  it('the reference never wraps', async () => {
    const { default: SrBookingConfirmed } = await import('@/components/silk-road/booking/own/SrBookingConfirmed');
    const h = renderToStaticMarkup(
      createElement(SrBookingConfirmed, {
        booking: { ref: 'VR-XQYX-30', start: '2027-01-04T14:00:00.000Z', end: '2027-01-04T15:00:00.000Z', tz: 'America/Toronto', manageUrl: 'https://visaroads.com/fa/book-meeting#manage=x' },
        zoneName: 'تورنتو',
        businessZone: 'America/Toronto',
        telegramUrl: 'https://t.me/x',
      }),
    );
    expect(h).toMatch(/<p dir="ltr" class="whitespace-nowrap[^"]*">VR-XQYX-30<\/p>/);
  });
});

describe('static after-booking ticket (re-gate minor 4)', () => {
  it('is wrapped so it hides once the real pass is on screen, and stays in the server HTML', async () => {
    const { readFileSync } = await import('fs');
    const { join } = await import('path');
    const root = join(__dirname, '../../..');
    const src = readFileSync(join(root, 'components/silk-road/booking/SrBookMeeting.tsx'), 'utf8');
    // Built from parts: lib/ is in Tailwind's content globs, and a class-shaped string here would emit a broken rule.
    const hideWhenDone = ['[html[data-own-booking', 'done]_&]:hidden'].join('=');
    const at = src.indexOf(`className="${hideWhenDone}"`);
    expect(at).toBeGreaterThan(-1);
    expect(src.indexOf('<SrAfterBookingTicket', at) - at).toBeLessThan(120);
    const own = readFileSync(join(root, 'components/silk-road/booking/own/SrOwnBooking.tsx'), 'utf8');
    expect(own).toContain("root.dataset.ownBooking = 'done'");
  });
});
