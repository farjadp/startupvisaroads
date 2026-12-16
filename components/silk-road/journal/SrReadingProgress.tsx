'use client';
// ============================================================================
// Component: components/silk-road/journal/SrReadingProgress.tsx
// The article's reading line (spec 12 §5a): 3px under the 80px header, how
// far the viewport's 25 % line has travelled through #article-body (not the
// whole document, so FAQ and footer do not count). Transform only
// (scale-x, from the right: the reading start); rAF-throttled; hidden when
// the body is shorter than 1.5 viewports. Decorative: aria-hidden.
// ============================================================================
import { readFraction } from '@/lib/silk-road/journal';
import React, { useEffect, useRef, useState } from 'react';

/** `dir="ltr"` (the English article) grows the line from the left, where English reading starts. */
export default function SrReadingProgress({ targetId, dir = 'rtl' }: { targetId: string; dir?: 'rtl' | 'ltr' }) {
  const bar = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const body = document.getElementById(targetId);
    if (!body) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const rect = body.getBoundingClientRect();
      setShown(rect.height > 1.5 * vh);
      // A DOM transform, not a React style prop: the page carries no inline style in its HTML.
      bar.current?.animate([{ transform: `scaleX(${readFraction(rect.top, rect.height, vh).toFixed(4)})` }], { duration: 0, fill: 'forwards' });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    const ro = new ResizeObserver(onScroll);
    ro.observe(body);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      ro.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [targetId]);

  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-x-0 top-20 z-40 h-[3px] bg-sr-navy/[0.08] transition-opacity duration-300 ${shown ? 'opacity-100' : 'opacity-0'}`}>
      <div ref={bar} className={`h-full w-full ${dir === 'ltr' ? 'origin-left' : 'origin-right'} scale-x-0 bg-sr-progress`} />
    </div>
  );
}
