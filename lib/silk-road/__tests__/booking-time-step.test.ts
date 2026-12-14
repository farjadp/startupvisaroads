// Server-renders the time step (effects do not run; no DOM needed).
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import SrTimeStep from '@/components/silk-road/booking/own/SrTimeStep';

const day = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
const start = `${day}T14:00:00.000Z`;
const end = `${day}T15:00:00.000Z`;

const render = () =>
  renderToStaticMarkup(
    createElement(SrTimeStep, {
      state: { status: 'ready', slots: [{ start, end }] },
      tz: 'UTC',
      day,
      start: null,
      takenNotice: null,
      onZone: () => {},
      onDay: () => {},
      onSlot: () => {},
      onNext: () => {},
      onRetry: () => {},
      onFallback: () => {},
      telegramUrl: 'https://t.me/example',
      businessZone: 'America/Toronto',
    }),
  );

const text = (html: string) => html.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, '');

describe('time step text (design QA 10)', () => {
  it('the slots legend keeps a space between the Jalali and Gregorian dates', () => {
    const legend = render().match(/<legend[^>]*>([\s\S]*?)<\/legend>/)?.[1] ?? '';
    // A Persian letter straight before a Persian digit means two dates ran together («دی۲۵»).
    expect(text(legend)).not.toMatch(/[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC][\u06F0-\u06F9]/);
    expect(text(legend).length).toBeGreaterThan(10);
  });
});

describe('zone line (design QA 7)', () => {
  it('the zone select starts folded and really hidden (no display class overriding [hidden])', () => {
    const box = render().match(/<div id="booking-zone-box"[^>]*>/)?.[0] ?? '';
    expect(box).toContain('hidden=""');
    expect(box).not.toMatch(/class="(?:[^"]* )?flex[ "]/);
  });
  it('one week of the grid at a time', () => {
    expect(render().match(/role="row"/g)).toHaveLength(2); // weekday header + one week
  });
});
