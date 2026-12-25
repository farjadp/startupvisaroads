// ============================================================================
// Component: components/silk-road/SrRefundSlip.tsx
// One route's refund undertaking on /fa/pricing (spec 06 §5.2, §12.4): a
// native <details>, closed by default, every word quoted from the route
// guide's «تعهد بازگشت وجه» section (lib/silk-road/instalments). Closed it
// reads like a receipt strip with a perforated top edge; open, «تعهد ما» and
// «بیرون از تعهد» sit side by side like the halves of a counterfoil. The
// text is in the server HTML whether open or not.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import type { Refund } from '@/lib/silk-road/instalments';
import { pricingLabels } from '@/content/fa/silk-road-labels';
import { pricingLabelsEn } from '@/content/en/pricing-board';
import SrLatin from './guide/SrLatin';

const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry';

export default function SrRefundSlip({
  refund,
  route,
  guideHref,
  locale = 'fa',
}: {
  refund: Refund;
  route: string;
  guideHref: string;
  locale?: 'fa' | 'en';
}) {
  const L = locale === 'en' ? pricingLabelsEn : pricingLabels;
  return (
    <details className="group relative rounded-sr-row border border-sr-line-light bg-white">
      {/* Perforation and the two notches (decorative). */}
      <span aria-hidden="true" className="absolute inset-x-3 top-0 border-t-2 border-dotted border-sr-line-light" />
      <span aria-hidden="true" className="absolute -start-[7px] -top-[7px] h-3.5 w-3.5 rounded-full border border-sr-line-light bg-sr-blush-tint" />
      <span aria-hidden="true" className="absolute -end-[7px] -top-[7px] h-3.5 w-3.5 rounded-full border border-sr-line-light bg-sr-blush-tint" />
      <summary
        className={`flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-sr-row px-4 py-3 text-[13.5px] font-extrabold text-sr-mulberry [&::-webkit-details-marker]:hidden ${focusNavy}`}
      >
        <span>{refund.heading}</span>
        <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-sr-blush text-base font-black transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none">
          +
        </span>
      </summary>
      <div className="px-4 pb-5 text-[13.5px] leading-[1.85] text-sr-mulberry-ink motion-safe:group-open:animate-sr-panel">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-sr-row bg-sr-blush-tint p-3">
            <p className="text-xs font-black text-sr-gold-ink">{refund.why.heading}</p>
            <ul className="mt-2 space-y-1.5">
              {refund.why.items.map((it) => (
                <li key={it} className="flex gap-2">
                  <span aria-hidden="true" className="font-black text-sr-gold-ink">✓</span>
                  <span>
                    <SrLatin text={it} locale={locale} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-sr-row border border-dashed border-sr-line-light p-3">
            <p className="text-xs font-black text-sr-ink-muted">{refund.watch.heading}</p>
            <ul className="mt-2 space-y-1.5">
              {refund.watch.items.map((it) => (
                <li key={it} className="flex gap-2">
                  <span aria-hidden="true" className="text-sr-ink-muted">–</span>
                  <span>
                    <SrLatin text={it} locale={locale} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-4">
          <SrLatin text={refund.undertaking} locale={locale} />
        </p>
        {refund.bullets.length > 0 && (
          <ul className="mt-3 space-y-2">
            {refund.bullets.map((b) => (
              <li key={b} className="flex gap-2">
                <span aria-hidden="true" className="mt-[0.75em] h-1.5 w-1.5 shrink-0 rounded-full bg-sr-saffron" />
                <span>
                  <SrLatin text={b} locale={locale} />
                </span>
              </li>
            ))}
          </ul>
        )}
        {refund.callout && (
          <p className="mt-4 rounded-sr-row bg-sr-mulberry-deep p-4 font-bold text-sr-parchment">
            <SrLatin text={refund.callout} locale={locale} />
          </p>
        )}
        <Link
          href={`${guideHref}${refund.anchor}`}
          className={`mt-3 inline-flex min-h-11 items-center rounded-sm text-[13px] font-extrabold text-sr-gold-ink underline underline-offset-4 hover:decoration-2 ${focusNavy}`}
        >
          {L.fullText(route)}
        </Link>
      </div>
    </details>
  );
}
