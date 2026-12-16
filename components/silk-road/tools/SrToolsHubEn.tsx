// ============================================================================
// Component: components/silk-road/tools/SrToolsHubEn.tsx
// /en/tools in website v2 (template 'tools', English). The live English hub
// has one tool, the Express Entry diagnostic; this is that hub in Silk: the
// same label, h1, intro and one card whose whole surface is the link, with
// the same h2, tag and description (messages/en.json → Tools). The Persian
// hub's other tools (route map, checkers, settlement funds) exist only in
// Persian and are not listed. Server component; the link reports the click.
// ============================================================================
import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SR_LTR_LEADING } from '../ltr-leading';
import SrToolLink from './SrToolLink';
import { ringMul } from './SrToolParts';

export type ToolsHubEnCopy = {
  eyebrow: string;
  title: string;
  sub: string;
  tools: { id: string; href: string; name: string; desc: string; tag: string }[];
};

export default function SrToolsHubEn({ copy }: { copy: ToolsHubEnCopy }) {
  return (
    <div dir="ltr" className={`w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink ${SR_LTR_LEADING}`}>
      <div className="px-4 pb-8 pt-8 md:px-[5.5%] lg:pt-12">
        <div className="mx-auto max-w-sr-desk">
          <p className="w-fit rounded-full border border-sr-saffron/55 bg-white px-3 py-1 text-[12.5px] font-extrabold text-sr-gold-ink">{copy.eyebrow}</p>
          <h1 className="mt-3 text-[clamp(28px,3.4vw,46px)] font-black leading-[1.2] text-sr-mulberry">{copy.title}</h1>
          <p className="mt-3 max-w-[64ch] text-[15px] leading-[1.6] text-sr-ink-muted sm:text-[16px]">{copy.sub}</p>
        </div>
      </div>

      <div className="px-4 pb-16 md:px-[5.5%]">
        <ul className="m-0 mx-auto grid max-w-sr-desk list-none gap-4 p-0">
          {copy.tools.map((tool) => (
            <li key={tool.id}>
              <SrToolLink
                href={tool.href}
                tool={tool.id === 'express-entry' ? 'crs' : tool.id}
                placement="hub"
                className={`group flex flex-col gap-4 rounded-sr-panel border border-sr-mulberry bg-sr-mulberry-deep px-5 py-6 text-white transition-colors duration-200 hover:bg-sr-mulberry sm:px-7 md:flex-row md:items-center md:justify-between md:gap-8 ${ringMul}`}
              >
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-[clamp(20px,2.2vw,26px)] font-black leading-[1.3] text-white">{tool.name}</h2>
                    <span className="rounded-full bg-sr-saffron px-2.5 py-0.5 text-[12px] font-extrabold text-sr-mulberry-deep">{tool.tag}</span>
                  </div>
                  <p className="max-w-[72ch] text-[15px] leading-[1.6] text-white/90">{tool.desc}</p>
                </div>
                <span aria-hidden="true" className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sr-saffron text-sr-mulberry-deep transition-transform duration-200 motion-safe:group-hover:translate-x-1">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </SrToolLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
