// ============================================================================
// Component: components/silk-road/tools/SrToolPage.tsx
// The frame every Persian tool page shares (spec design/silk-road/specs/
// tools.md §1): breadcrumb, the one h1 and its intro, the tool itself (a
// client component passed as children), then the server-rendered
// «how it works», the FAQ and the official sources, so a crawler and a
// reader without JavaScript get the whole explanation. Server component.
// ============================================================================
import React from 'react';
import Faq from '@/components/fa/motion/Faq';
import type { FaFaq } from '@/lib/fa/content';
import { domainOf } from '@/lib/silk-road/guide';
import { TOOLS_HUB_PATH } from '@/lib/fa/tool-paths';
import { toolsCommon as T } from '@/content/fa/tools';
import SrLatin from '../guide/SrLatin';
import SrTrackedLink from '../SrTrackedLink';
import { ringMul } from './SrToolParts';

export type ToolSource = { url: string; label?: string; checked?: string };

export default function SrToolPage({
  jsonLd,
  crumb,
  eyebrow,
  title,
  sub,
  children,
  how,
  extra,
  faq,
  faqHeading,
  sources,
  sourcesHeading,
  reserveTitle = false,
}: {
  jsonLd: React.ReactNode;
  /** The last breadcrumb (this page). */
  crumb: string;
  eyebrow?: React.ReactNode;
  title: string;
  sub: string;
  children: React.ReactNode;
  how: { heading: string; body: string[] };
  /** Server-rendered blocks between «how» and the FAQ (criteria list, guide FAQ). */
  extra?: React.ReactNode;
  faq: FaFaq[];
  faqHeading: string;
  sources?: ToolSource[];
  sourcesHeading?: string;
  /**
   * Reserve the h1's usual height (three lines on phones, two from sm) so the
   * swap from the fallback face to Vazirmatn does not push the tool down
   * (checker CLS 0.09–0.31 in a production build, 14 Dec 2026).
   */
  reserveTitle?: boolean;
}) {
  return (
    <div className="w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink">
      {jsonLd}
      <div className="px-4 pb-6 pt-6 md:px-[5.5%] lg:pt-9">
        <div className="mx-auto max-w-sr-desk">
          <nav aria-label="مسیر صفحه">
            <ol className="m-0 flex list-none flex-wrap items-center gap-x-2 gap-y-1 p-0 text-[12.5px] font-bold text-sr-ink-muted">
              <li>
                <SrTrackedLink href="/" area="page" className={`inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:text-sr-mulberry hover:underline ${ringMul}`}>
                  {T.home}
                </SrTrackedLink>
              </li>
              <li aria-hidden="true">/</li>
              {crumb !== T.hub && (
                <>
                  <li>
                    <SrTrackedLink href={TOOLS_HUB_PATH} area="page" className={`inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:text-sr-mulberry hover:underline ${ringMul}`}>
                      {T.hub}
                    </SrTrackedLink>
                  </li>
                  <li aria-hidden="true">/</li>
                </>
              )}
              <li aria-current="page" className="text-sr-mulberry">
                <SrLatin text={crumb} />
              </li>
            </ol>
          </nav>
          <div className="mt-3 flex max-w-[760px] flex-col gap-2.5">
            {eyebrow && <p className="w-fit rounded-full border border-sr-saffron/55 bg-white px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink">{eyebrow}</p>}
            <h1 className={`text-[clamp(26px,3vw,40px)] font-black leading-[1.3] text-sr-mulberry [text-wrap:balance] ${reserveTitle ? 'min-h-[3.9em] sm:min-h-[2.6em]' : ''}`}>
              <SrLatin text={title} />
            </h1>
            <p className="max-w-[68ch] text-[14.5px] leading-[1.9] text-sr-ink-muted sm:text-[15.5px]">
              <SrLatin text={sub} />
            </p>
          </div>
        </div>
      </div>

      <div className="px-4 pb-12 md:px-[5.5%]">
        <div className="mx-auto max-w-sr-desk">
          {children}
          <p className="mt-4 text-[12.5px] font-bold leading-[1.8] text-sr-ink-muted">{T.legal}</p>
        </div>
      </div>

      <section aria-labelledby="tool-how" className="bg-white px-4 py-12 md:px-[5.5%] md:py-16">
        <div className="mx-auto max-w-sr-desk">
          <h2 id="tool-how" className="text-[clamp(22px,2.4vw,30px)] font-black leading-[1.4] text-sr-mulberry">
            {how.heading}
          </h2>
          <div className="mt-4 grid max-w-[72ch] gap-3 text-[15px] leading-[1.95] text-sr-mulberry-ink">
            {how.body.map((p) => (
              <p key={p}>
                <SrLatin text={p} />
              </p>
            ))}
          </div>
          {extra}
        </div>
      </section>

      {faq.length > 0 && (
        <section aria-labelledby="tool-faq" className="px-4 py-12 md:px-[5.5%] md:py-16">
          <div className="mx-auto max-w-sr-desk">
            <h2 id="tool-faq" className="mb-6 text-[clamp(22px,2.4vw,30px)] font-black leading-[1.4] text-sr-mulberry">
              {faqHeading}
            </h2>
            <Faq variant="silk" items={faq} idPrefix="tool-faq" headingLevel="h3" defaultOpen={null} />
          </div>
        </section>
      )}

      {sources && sources.length > 0 && (
        <section aria-labelledby="tool-sources" className="border-t border-sr-line-light px-4 py-10 md:px-[5.5%]">
          <div className="mx-auto max-w-sr-desk">
            <h2 id="tool-sources" className="text-[19px] font-black text-sr-mulberry">
              {sourcesHeading}
            </h2>
            <ol className="m-0 mt-4 grid list-none gap-2 p-0 sm:grid-cols-2" dir="ltr">
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-11 flex-col justify-center rounded-sm text-[13.5px] font-bold text-sr-mulberry underline decoration-sr-saffron decoration-2 underline-offset-4 hover:decoration-sr-mulberry ${ringMul}`}>
                    <span className="break-all">{s.label ?? domainOf(s.url)}</span>
                    {s.label && <span className="text-[12px] font-medium text-sr-ink-muted no-underline">{domainOf(s.url)}</span>}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
