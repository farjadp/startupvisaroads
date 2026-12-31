// ============================================================================
// Component: components/silk-road/guide/SrMidGuideCta.tsx
// One booking band in the middle of a route guide: long guides (Finland is
// ~19,000px) otherwise offered a call to action only at the top and the end.
// Gold pill to /book-meeting with the guide's destination pre-selected
// (bookingRouteFor), and a text link to the route quiz. No price, no "free":
// the booking page says what a session is. The line is a <p>, not a
// heading, so the guide's heading outline (an SEO-parity input) is unchanged. Words: content/silk-road/guide.ts.
// ============================================================================
import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { guideCopy, type GuideLocale } from '@/content/silk-road/guide';
import { bookingRouteFor } from '@/lib/silk-road/guide';
import { goldPill, textLink } from '../buttons';
import SrTrackedLink from '../SrTrackedLink';

export default function SrMidGuideCta({ path, locale = 'fa' }: { path: string; locale?: GuideLocale }) {
  const c = guideCopy(locale).midCta;
  const en = locale !== 'fa'; // ru: the English layout
  const route = bookingRouteFor(path);
  const href = route ? `/book-meeting?route=${route}` : '/book-meeting';
  const Arrow = en ? ArrowRight : ArrowLeft;
  const lang = en ? { locale } : {};
  // ru: the longer Russian line and link do not fit side by side at md; go row at lg, links stacked there.
  const ru = locale === 'ru';
  return (
    <aside aria-labelledby="mid-cta-h" className="bg-sr-blush px-5 py-10 md:px-8 lg:px-[5.5%]">
      <div className={`mx-auto flex max-w-sr-programme flex-col gap-5 rounded-sr-card border border-sr-line-light border-s-4 border-s-sr-saffron bg-white px-6 py-7 shadow-sr-paper ${ru ? 'lg:flex-row lg:items-center lg:justify-between' : 'md:flex-row md:items-center md:justify-between'} md:px-8`}>
        <div>
          <p className="text-xs font-extrabold text-sr-ink-muted">{c.eyebrow}</p>
          <p id="mid-cta-h" className="mt-1.5 max-w-[40ch] text-xl font-black leading-[1.6] text-sr-mulberry [text-wrap:balance] md:text-2xl">
            {c.heading}
          </p>
        </div>
        <div className={`flex shrink-0 flex-col items-stretch gap-2 sm:flex-row sm:items-center${ru ? ' lg:flex-col lg:items-stretch' : ''}`}>
          <SrTrackedLink href={href} area="cta" label={c.book} className={`group ${goldPill}`} {...lang}>
            <span>{c.book}</span>
            <Arrow aria-hidden="true" className="h-4 w-4 shrink-0" />
          </SrTrackedLink>
          <SrTrackedLink href="/which-path" area="cta" label={c.quiz} className={`${textLink} justify-center px-3 text-sm`} {...lang}>
            {c.quiz}
          </SrTrackedLink>
        </div>
      </div>
    </aside>
  );
}
