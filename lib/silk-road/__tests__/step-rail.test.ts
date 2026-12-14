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
