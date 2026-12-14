// ============================================================================
// Component: components/silk-road/guide/SrStatusNotice.tsx
// The gold status band under the hero (spec 02 §3 row 2, spec 04 §5.2): the
// live FaStatus title and body, and its CTA as a mulberry pill. A region
// named by the status title. Paused: a mulberry dot; closed: the country
// accent dot passed in by the layout (the USA red), changed: none.
// Every word is page.status (content/fa/*.ts).
// ============================================================================
import React from 'react';
import type { FaStatus } from '@/lib/fa/content';
import SrGuideCta from './SrGuideCta';
import SrLatin from './SrLatin';

export default function SrStatusNotice({ status, dot = 'bg-sr-mulberry' }: { status: FaStatus; dot?: string }) {
  return (
    <section aria-label={status.title} className="bg-sr-saffron px-5 py-3.5 text-sr-mulberry-deep md:px-8 lg:px-[5.5%]">
      <div className="mx-auto flex max-w-sr-programme flex-col gap-3 motion-safe:animate-sr-panel md:flex-row md:items-center md:justify-between md:gap-6">
        <p className="min-w-0 text-sm leading-[1.9]">
          {status.tone !== 'changed' && <span aria-hidden="true" className={`me-2 inline-block h-2.5 w-2.5 rounded-full align-middle ${dot}`} />}
          <strong className="font-black">
            <SrLatin text={status.title} />.
          </strong>{' '}
          <SrLatin text={status.body} />
        </p>
        {status.cta && (
          <SrGuideCta
            cta={status.cta}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-sr-mulberry px-5 text-sm font-extrabold text-white transition-colors duration-150 hover:bg-sr-mulberry-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry-deep"
          />
        )}
      </div>
    </section>
  );
}
