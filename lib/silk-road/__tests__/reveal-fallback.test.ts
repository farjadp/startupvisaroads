import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Reveal from '@/components/fa/motion/Reveal';

const root = process.cwd();

describe('v2 content never waits on JS or a scroll (design QA 14 Dec 2026)', () => {
  it('Reveal marks its element for the no-JS / reduced-motion fallback', () => {
    const html = renderToStaticMarkup(React.createElement(Reveal, null, 'متن'));
    expect(html).toMatch(/class="sr-reveal"/);
  });

  it('the shared motion pieces add no unscoped reduced-motion override (v2-off output stays production)', () => {
    for (const f of ['components/fa/motion/Reveal.tsx', 'components/fa/motion/MaskText.tsx', 'components/fa/motion/Rule.tsx', 'components/fa/motion/SlowZoom.tsx']) {
      expect(readFileSync(join(root, f), 'utf8'), f).not.toMatch(/motion-reduce:!/);
    }
  });

  it('every in-view entrance carries the hook', () => {
    for (const f of ['components/fa/motion/Reveal.tsx', 'components/fa/motion/MaskText.tsx', 'components/fa/motion/Rule.tsx', 'components/fa/motion/SlowZoom.tsx', 'components/pricing/PaymentTimeline.tsx']) {
      expect(readFileSync(join(root, f), 'utf8'), f).toContain('sr-reveal');
    }
    const li = readFileSync(join(root, 'components/pricing/PaymentTimeline.tsx'), 'utf8');
    expect(li.match(/sr-reveal/g)?.length).toBe(3);
  });

  it('globals.css shows the final state with no scripting and with reduced motion, v2 shell only', () => {
    const css = readFileSync(join(root, 'app/globals.css'), 'utf8');
    for (const q of ['@media (scripting: none)', '@media (prefers-reduced-motion: reduce)']) {
      const at = css.indexOf(`${q} {\n  [data-sr-shell] .sr-reveal`);
      expect(at, q).toBeGreaterThan(-1);
    }
    expect(css).toMatch(/\[data-sr-shell\] \.sr-reveal \{ opacity: 1 !important; transform: none !important; filter: none !important; \}/);
  });
});
