// ============================================================================
// Component: components/silk-road/guide/SrGuideFaq.tsx
// The FAQ stop of the v2 guide templates (03, 02, 04): the head on the start
// side (sticky at lg), the live questions beside it as h4 under their group
// h3s, ids faq1-n… as live. With visuals on the page, groups after the first
// fold under «پرسش‌های بیشتر» (still in the HTML). Extracted from
// SrGuideLayout so the three templates share one FAQ.
// ============================================================================
import { faqQuestionLevel } from '@/lib/silk-road/headings';
import React from 'react';
import type { FaPage } from '@/lib/fa/content';
import { guideCopy, guideNum, type GuideLocale } from '@/content/silk-road/guide';
import { FaStop, FaTick } from '@/components/fa/FaRoute';
import { Detail } from '@/components/guide/visual';
import SrFaqList from './SrFaqList';

export default function SrGuideFaq({
  page,
  visual,
  idPrefix = (gi: number) => `faq${gi + 1}`,
  questionLevel = 'h4',
  locale = 'fa',
}: {
  page: FaPage;
  visual: boolean;
  /** Ids of each group's questions; the live layouts differ (guide faq1-…, simple faq0-…). */
  idPrefix?: (gi: number) => string;
  /** Live guides put questions under group h3s (h4); the live simple layout uses h3. */
  questionLevel?: 'h3' | 'h4';
  locale?: GuideLocale;
}) {
  const c = guideCopy(locale).faq;
  const en = locale !== 'fa'; // ru: the English layout
  const fa = (n: number | string) => guideNum(n, locale);
  const groups = page.faqGroups ?? [{ heading: '', faqs: page.faqs }];
  const faqGroup = (g: (typeof groups)[number], gi: number) => (
    <div key={gi} id={g.heading ? `faq-${gi + 1}` : undefined} className="scroll-mt-[136px]">
      {g.heading && <h3 className="mb-3 text-sm font-extrabold text-sr-mulberry">{g.heading}</h3>}
      <SrFaqList items={g.faqs} idPrefix={idPrefix(gi)} headingLevel={faqQuestionLevel(Boolean(g.heading), questionLevel)} defaultOpen={gi === 0 ? 0 : null} {...(en ? { done: c.done, dir: 'ltr' as const } : {})} />
    </div>
  );
  if (page.faqs.length === 0) return null;
  return (
    <FaStop id="faq" message={c.done} className="scroll-mt-[136px] border-b border-sr-line-light bg-white px-5 py-14 md:px-8 md:py-[72px] lg:px-[5.5%]">
      {/* .fi-faq-grid: the head on the start side, the questions beside it. */}
      <div className="mx-auto grid max-w-sr-programme grid-cols-1 gap-8 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:gap-12">
        <div className="grid h-fit grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-2 lg:sticky lg:top-[156px]">
          <span aria-hidden="true" className="row-span-3 mt-1 h-fit rounded-sr-row border border-sr-mulberry/20 bg-white px-2 py-1 text-xs font-black text-sr-mulberry">
            {fa(String(page.sections.length + 1).padStart(2, '0'))}
          </span>
          <span className="text-xs font-extrabold text-sr-ink-muted">{c.eyebrow}</span>
          <h2 id="faq-q" className="text-[clamp(26px,3.4vw,42px)] font-black leading-[1.35] text-sr-mulberry">
            {c.heading}
          </h2>
          <span className="inline-flex items-center gap-2 text-xs text-sr-ink-muted">
            <FaTick id="faq" />
            {c.task}
          </span>
        </div>
        <div className="grid min-w-0 gap-10">
          {groups.slice(0, visual ? 1 : groups.length).map(faqGroup)}
          {visual && groups.length > 1 && (
            <Detail lang={locale === 'fa' ? 'fa' : 'en'} label={`${c.more[0]}${fa(groups.slice(1).reduce((n, g) => n + g.faqs.length, 0))}${c.more[1]}`} closeLabel={c.moreClose}>
              <div className="grid gap-10">{groups.slice(1).map((g, gi) => faqGroup(g, gi + 1))}</div>
            </Detail>
          )}
        </div>
      </div>
    </FaStop>
  );
}
