'use client';

// ============================================================================
// Component: components/fa/QuizEcho.tsx
// One line at the top of a guide, for a reader who has already taken the
// assessment: either "this is the route you were pointed at", or "you were
// pointed somewhere else — here it is".
//
// Renders nothing on the server and nothing on the first client paint, so it
// can never cause a hydration mismatch and never shifts the layout for a
// reader who has not taken the quiz.
// ============================================================================
import React, { useEffect, useState } from 'react';
import { ArrowLeft, X } from 'lucide-react';
import { Link } from '@/navigation';
import { recall, forget, echoFor, type Echo } from '@/lib/fa/quiz-memory';

/** `variant="silk"`: the website v2 programme hero (dark ground, saffron rule); `"light"`: the v2 ice hero (spec 23); default unchanged. */
export default function QuizEcho({ pagePath, variant = 'ink' }: { pagePath: string; variant?: 'ink' | 'silk' | 'light' }) {
  const [echo, setEcho] = useState<Echo | null>(null);

  useEffect(() => {
    setEcho(echoFor(recall(), pagePath));
  }, [pagePath]);

  if (!echo) return null;

  if (variant === 'light') {
    return (
      <aside className="flex flex-wrap items-center gap-3 rounded-e-sr-card border-s-2 border-sr-gold-ink bg-white py-2 pe-2 ps-4 text-sm text-sr-mulberry-ink">
        {echo.kind === 'match' ? (
          <span>ارزیابی شما همین مسیر را پیشنهاد داده بود.</span>
        ) : (
          <>
            <span>ارزیابی شما «{echo.title}» را پیشنهاد داده بود.</span>
            <Link href={echo.href} className="group inline-flex min-h-11 items-center gap-1.5 font-bold text-sr-mulberry hover:text-sr-gold-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-mulberry">
              رفتن به آن راهنما
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:-translate-x-1" />
            </Link>
          </>
        )}
        <button
          type="button"
          onClick={() => { forget(); setEcho(null); }}
          aria-label="حذف نتیجه‌ی ارزیابی ذخیره‌شده"
          className="ms-auto grid h-11 w-11 place-items-center rounded-full text-sr-ink-muted transition-colors hover:text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-mulberry"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </aside>
    );
  }

  if (variant === 'silk') {
    return (
      <aside className="flex flex-wrap items-center gap-3 rounded-e-sr-card border-s-2 border-sr-saffron bg-white/[0.06] py-2 pe-2 ps-4 text-sm text-white/[0.85]">
        {echo.kind === 'match' ? (
          <span>ارزیابی شما همین مسیر را پیشنهاد داده بود.</span>
        ) : (
          <>
            <span>ارزیابی شما «{echo.title}» را پیشنهاد داده بود.</span>
            <Link href={echo.href} className="group inline-flex min-h-11 items-center gap-1.5 font-bold text-sr-saffron-soft hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-saffron">
              رفتن به آن راهنما
              <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5 transition-transform motion-safe:group-hover:-translate-x-1" />
            </Link>
          </>
        )}
        <button
          type="button"
          onClick={() => { forget(); setEcho(null); }}
          aria-label="حذف نتیجه‌ی ارزیابی ذخیره‌شده"
          className="ms-auto grid h-11 w-11 place-items-center rounded-full text-white/60 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sr-saffron"
        >
          <X aria-hidden="true" className="h-4 w-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="mt-8 flex flex-wrap items-center gap-3 border-s-2 border-[#CCFF00] bg-[#1a1a1a]/[0.04] ps-5 pe-3 py-3 text-sm">
      {echo.kind === 'match' ? (
        <span>ارزیابی شما همین مسیر را پیشنهاد داده بود.</span>
      ) : (
        <>
          <span className="text-[#1a1a1a]/75">ارزیابی شما «{echo.title}» را پیشنهاد داده بود.</span>
          <Link href={echo.href} className="group inline-flex items-center gap-1.5 font-bold">
            رفتن به آن راهنما
            <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
          </Link>
        </>
      )}
      <button
        type="button"
        onClick={() => { forget(); setEcho(null); }}
        aria-label="حذف نتیجه‌ی ارزیابی ذخیره‌شده"
        className="ms-auto p-1 text-[#1a1a1a]/45 hover:text-[#1a1a1a] transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </aside>
  );
}
