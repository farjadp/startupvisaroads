'use client';

// ============================================================================
// Component: components/silk-road/home/SrHeroMotionToggle.tsx
// «توقف حرکت» / «ادامهٔ حرکت»: pauses every looping motion in the hero (the
// slow zoom of the photograph and the travelling gold dot). aria-pressed is
// true while paused.
//
// It writes data-motion="on" | "off" on the hero section ([data-sr-hero]);
// the hero's classes read it through the named group `group/hero`. With no
// choice made, CSS alone decides: motion runs, except under
// prefers-reduced-motion where it starts paused, so the server HTML is right
// before hydration. One-off entrances (headline, route draw) are not looping
// and are not affected; they are already off under reduced motion.
// ============================================================================
import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { ui } from '@/content/fa/silk-road';
import { isMotionPaused, nextMotionChoice, type MotionChoice } from '@/lib/silk-road/motion';

export default function SrHeroMotionToggle({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [choice, setChoice] = useState<MotionChoice>('auto');
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const hero = ref.current?.closest<HTMLElement>('[data-sr-hero]');
    if (!hero) return;
    if (choice === 'auto') hero.removeAttribute('data-motion');
    else hero.setAttribute('data-motion', choice);
  }, [choice]);

  const paused = isMotionPaused(choice, reduced);
  const Icon = paused ? Play : Pause;

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={paused}
      onClick={() => setChoice(nextMotionChoice(paused))}
      className={`inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 bg-sr-navy/60 px-4 text-xs font-bold text-white backdrop-blur-sm transition-colors duration-150 hover:border-sr-gold hover:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold ${className}`}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {paused ? ui.motionResume : ui.motionPause}
    </button>
  );
}
