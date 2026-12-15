'use client';
// ============================================================================
// Component: components/silk-road/contact/SrStickyBook.tsx
// /fa/contact on phones: a booking button pinned to the bottom once the
// reader has scrolled past the hero, hidden again while the booking section
// itself is on screen (15 Dec 2026: the free session is this page's main job).
// ============================================================================
import React, { useEffect, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link } from '@/navigation';

export default function SrStickyBook({ label, targetId }: { label: string; targetId: string }) {
  const [show, setShow] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    let inView = false;
    const target = document.getElementById(targetId);
    const io = target ? new IntersectionObserver(([e]) => { inView = e.isIntersecting; onScroll(); }) : null;
    if (target && io) io.observe(target);
    function onScroll() { setShow(window.scrollY > 520 && !inView); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener('scroll', onScroll); io?.disconnect(); };
  }, [targetId]);
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-x-3 bottom-3 z-40 md:hidden"
          initial={reduced ? false : { y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <Link href="/book-meeting" className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-sr-saffron px-5 py-3 text-[15px] font-black text-sr-mulberry-deep shadow-[0_12px_30px_-10px_rgba(27,42,68,0.6)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry">
            <CalendarDays aria-hidden="true" className="h-5 w-5" />
            {label}
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
