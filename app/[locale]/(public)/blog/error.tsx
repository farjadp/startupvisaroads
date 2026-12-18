'use client';
// ============================================================================
// app/[locale]/(public)/blog/error.tsx
// The magazine's error boundary (spec 16 §5h, also owed by 09): when the
// journal, a search or an article fails to load, one calm block with a retry
// (`retry()`, Next 16.3+: re-fetches the segment; `reset()` alone only
// re-renders the failed server payload, so a database blip never clears)
// and a way out to the destination guides, which need no database. A
// streamed page can still answer 200 with this view, so it says noindex
// itself (React hoists the <meta> into <head>). Persian copy from spec 16 §5h; other
// locales get the English line, with /en/which-path as the way out (/en has
// no destinations page).
// ============================================================================
import React, { useEffect } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';

const COPY = {
  fa: { title: 'مجله الان در دسترس نیست.', retry: 'دوباره امتحان کنید', out: 'راهنمای مقصدها', outHref: '/fa/destinations', dir: 'rtl' as const },
  en: { title: 'The Journal is not available right now.', retry: 'Try again', out: 'Which path fits me?', outHref: '/en/which-path', dir: 'ltr' as const },
};

export default function BlogError({ error, retry, reset }: { error: Error & { digest?: string }; retry?: () => void; reset: () => void }) {
  const params = useParams<{ locale?: string }>();
  const locale = params?.locale === 'fa' ? 'fa' : 'en';
  const c = COPY[locale];

  useEffect(() => {
    // Server logs carry the real error; the digest ties this view to them.
    console.error('[blog] render failed', error.digest ?? error.message);
  }, [error]);

  return (
    <section dir={c.dir} role="alert" className="font-sr bg-sr-blush-tint px-4 py-20 md:px-[5.5%]">
      <meta name="robots" content="noindex" />
      <div className="mx-auto flex max-w-[640px] flex-col items-center gap-4 rounded-sr-panel border border-sr-line-light bg-white px-6 py-12 text-center shadow-sr-card">
        <h1 className="text-[22px] font-black leading-[1.5] text-sr-mulberry">{c.title}</h1>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <button
            type="button"
            onClick={() => (retry ?? reset)()}
            className="inline-flex min-h-[46px] items-center rounded-full bg-sr-mulberry px-6 py-2.5 text-sm font-extrabold text-white transition-colors duration-150 hover:bg-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-mulberry"
          >
            {c.retry}
          </button>
          <Link
            href={c.outHref}
            className="inline-flex min-h-11 items-center px-2 text-sm font-extrabold text-sr-gold-ink underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-navy"
          >
            {c.out}
          </Link>
        </div>
      </div>
    </section>
  );
}
