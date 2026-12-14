'use client';
// A number that eases from its previous value to the next (400 ms, ease-out),
// for totals that change under the reader's hand. Reduced motion: no tween.
import { useEffect, useRef, useState } from 'react';

export function useTween(value: number, ms = 400): number {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const start = from.current;
    if (start === value) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      from.current = value;
      setShown(value);
      return;
    }
    let raf = 0;
    let t0 = 0;
    const tick = (now: number) => {
      if (!t0) t0 = now;
      const x = Math.min(1, (now - t0) / ms);
      const eased = 1 - Math.pow(1 - x, 3);
      const v = Math.round(start + (value - start) * eased);
      from.current = v;
      setShown(v);
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);

  return shown;
}

