// ============================================================================
// Component: components/silk-road/tools/SrToolFrameEn.tsx
// The English v2 tool page frame (template 'tools', English): the live
// page's label ("Tools / Canada", with "Tools" now a link back to the hub),
// its one h1 and intro, then the tool itself, drawn unchanged and restyled
// in Silk by SR_INK_TOKEN_REMAP. The Persian frame (SrToolPage) carries
// «how it works», FAQ and sources that have no English source yet, so the
// English frame does not. Server component.
// ============================================================================
import React from 'react';
import { SR_LTR_LEADING } from '../ltr-leading';
import { SR_INK_TOKEN_REMAP } from '../ink-remap';
import SrTrackedLink from '../SrTrackedLink';
import { ringMul } from './SrToolParts';

export default function SrToolFrameEn({
  section,
  title,
  sub,
  children,
}: {
  /** The label after "Tools /" (e.g. "Canada"). */
  section: string;
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div dir="ltr" className={`w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink ${SR_LTR_LEADING}`}>
      <div className="px-4 pb-6 pt-6 md:px-[5.5%] lg:pt-9">
        <div className="mx-auto max-w-sr-desk">
          <p className="text-[12.5px] font-bold text-sr-ink-muted">
            <SrTrackedLink href="/tools" area="page" className={`inline-flex min-h-11 items-center rounded-sm underline-offset-4 hover:text-sr-mulberry hover:underline ${ringMul}`}>
              Tools
            </SrTrackedLink>{' '}
            / <span className="text-sr-mulberry">{section}</span>
          </p>
          <div className="mt-1 flex max-w-[760px] flex-col gap-2.5">
            <h1 className="text-[clamp(26px,3vw,40px)] font-black leading-[1.2] text-sr-mulberry [text-wrap:balance]">{title}</h1>
            <p className="max-w-[68ch] text-[15px] leading-[1.6] text-sr-ink-muted sm:text-[16px]">{sub}</p>
          </div>
        </div>
      </div>

      <div className="px-4 pb-16 md:px-[5.5%]">
        <div className={`mx-auto max-w-3xl rounded-sr-panel border border-sr-line-light bg-white px-5 py-6 sm:px-8 sm:py-8 ${SR_INK_TOKEN_REMAP}`}>{children}</div>
      </div>
    </div>
  );
}
