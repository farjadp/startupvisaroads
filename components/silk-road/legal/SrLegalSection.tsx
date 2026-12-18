// ============================================================================
// Component: components/silk-road/legal/SrLegalSection.tsx
// One clause of a legal document (spec 24 §4), rendered exactly as stored in
// content/fa/legal.ts: paragraphs, lists, small tables and the service-scope
// table. The only typography added is the isolation of Latin runs (SrLegalText).
// Top-level clauses are h2 with a gold margin numeral; sub-clauses h3.
// ============================================================================
import React from 'react';
import type { LegalBlock, LegalSection } from '@/lib/silk-road/legal';
import SrLegalText from './SrLegalText';

const P = 'max-w-[68ch] text-[15px] leading-[1.95] text-sr-ink';

function Block({ b }: { b: LegalBlock }) {
  switch (b.type) {
    case 'p':
      return (
        <p className={P}>
          <SrLegalText text={b.text} />
        </p>
      );
    case 'ul':
    case 'ol': {
      const L = b.type;
      return (
        <L className={`${P} flex flex-col gap-1.5 ps-5 ${L === 'ol' ? 'list-[persian]' : 'list-disc marker:text-sr-gold-ink'}`}>
          {b.items.map((it) => (
            <li key={it} className="ps-1">
              <SrLegalText text={it} />
            </li>
          ))}
        </L>
      );
    }
    case 'rows':
      return (
        <div className="overflow-x-auto rounded-sr-card border border-sr-line-light">
          <table className="w-full min-w-[520px] border-collapse text-start text-[13.5px] leading-[1.8]">
            <caption className="sr-only">{b.caption}</caption>
            <thead>
              <tr className="border-b-2 border-sr-mulberry bg-sr-blush-tint">
                {b.head.map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 text-start text-[13.5px] font-black text-sr-mulberry">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r) => (
                <tr key={r[0]} className="border-b border-sr-line-light last:border-b-0 print:break-inside-avoid">
                  <th scope="row" className="px-3 py-2 text-start align-top font-extrabold text-sr-mulberry">
                    <SrLegalText text={r[0]} />
                  </th>
                  <td className="px-3 py-2 align-top text-sr-ink">
                    <SrLegalText text={r[1]} />
                  </td>
                  <td className="px-3 py-2 align-top text-sr-ink">
                    <SrLegalText text={r[2]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'scope':
      return (
        <div className="grid overflow-hidden rounded-sr-card border border-sr-line-light sm:grid-cols-2">
          <p className="sr-only">{b.caption}</p>
          <div>
            <h3 className="border-b-2 border-sr-mulberry bg-sr-blush px-4 py-2.5 text-[14.5px] font-black text-sr-mulberry">{b.doHead}</h3>
            <ul className="flex flex-col divide-y divide-sr-line-light">
              {b.do.map((it) => (
                <li key={it} className="px-4 py-2.5 text-[14px] font-bold leading-[1.85] text-sr-ink">
                  <SrLegalText text={it} />
                </li>
              ))}
            </ul>
          </div>
          <div className="border-t border-sr-line-light sm:border-s sm:border-t-0">
            <h3 className="border-b-2 border-sr-mulberry bg-sr-mulberry px-4 py-2.5 text-[14.5px] font-black text-white">{b.dontHead}</h3>
            <ul className="flex flex-col divide-y divide-sr-line-light bg-sr-blush-tint">
              {b.dont.map((it) => (
                <li key={it} className="px-4 py-2.5 text-[14px] font-bold leading-[1.85] text-sr-ink">
                  <SrLegalText text={it} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
  }
}

export default function SrLegalSection({ section, level = 2 }: { section: LegalSection; level?: 2 | 3 }) {
  const H = level === 2 ? 'h2' : 'h3';
  return (
    <section aria-labelledby={`${section.id}-h`} className={level === 2 ? 'flex flex-col gap-4 border-b border-sr-blush pb-7 last:border-b-0 last:pb-0' : 'flex flex-col gap-3 pt-1'}>
      <H
        id={`${section.id}-h`}
        className={`flex scroll-mt-28 items-baseline gap-3 font-black leading-[1.6] text-sr-mulberry print:break-after-avoid ${level === 2 ? 'text-[18px] md:text-[19px]' : 'text-[16px]'}`}
      >
        {/* The anchor id sits on the heading's wrapper so the TOC and deep links land on it. */}
        <span id={section.id} aria-hidden="true" className="sr-only" />
        <span className="min-w-[2ch] shrink-0 font-sr-num text-[15px] font-black tabular-nums text-sr-gold-ink">{section.number}</span>
        <span>
          <SrLegalText text={section.heading} />
        </span>
      </H>
      {section.blocks.map((b, i) => (
        <Block key={i} b={b} />
      ))}
      {section.children?.map((c) => (
        <SrLegalSection key={c.id} section={c} level={3} />
      ))}
    </section>
  );
}
