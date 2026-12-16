// ============================================================================
// Component: components/silk-road/cases/SrCaseCard.tsx
// One case in the v2 grid (spec 13 §5d) and in the case page's related row
// (14 §5f). Every column of the live register is on it: citation and date
// (docket strip), route, outcome (shape + word), title, one-line lesson.
// One link per card: the title's anchor, stretched over the card.
// ============================================================================
import React from 'react';
import Link from 'next/link';
import type { CaseListItem } from '@/lib/case-studies/public';
import { OutcomeMark, TypeBadge } from '@/components/case-studies/Marks';
import SrDocketMark from './SrDocketMark';
import { caseWordsFor, routeLabelFor } from './words';
import type { Lang } from '@/components/case-studies/copy';
import { stretched } from '../journal/ui';
import SrLatin from '../guide/SrLatin';

export default function SrCaseCard({ item, headingLevel = 3, showType = false, lang = 'fa' }: { item: CaseListItem; headingLevel?: 2 | 3; showType?: boolean; lang?: Lang }) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const en = lang === 'en';
  const loc = en ? 'en' : 'fa';
  return (
    <article className="group relative flex h-full flex-col rounded-sr-panel border border-sr-line-light bg-sr-blush-tint transition-[background-color,border-color,box-shadow,transform] duration-150 hover:border-sr-saffron hover:bg-white hover:shadow-sr-card-hover motion-safe:hover:-translate-y-0.5">
      <SrDocketMark id={`cs-card-${item.slug}`} citation={item.citation} decisionDate={item.decisionDate} outcome={item.outcome} size="strip" {...(en ? { lang } : {})} />
      <div className="flex flex-1 flex-col gap-2 px-[18px] pb-[18px] pt-4">
        <p className="flex flex-wrap items-center gap-2 text-[11.5px] font-extrabold">
          <span className="rounded-full bg-sr-mulberry px-2.5 py-0.5 text-white">{routeLabelFor(item.route, lang)}</span>
          {item.outcome && <OutcomeMark outcome={item.outcome} lang={lang} className="text-sr-mulberry" />}
          {showType && <TypeBadge type={item.type} lang={lang} />}
        </p>
        <H className="text-[17px] font-black leading-[1.45] text-sr-mulberry">
          <Link href={`/${loc}/case-studies/${item.slug}`} className={`${stretched} focus-visible:after:outline-sr-navy`}>
            <SrLatin text={item.title} locale={loc} />
          </Link>
        </H>
        {item.lesson && (
          <p className="line-clamp-3 text-[13px] font-semibold leading-[1.65] text-sr-ink-muted">
            <SrLatin text={item.lesson} locale={loc} />
          </p>
        )}
        <span aria-hidden="true" className={`mt-auto pt-1 text-[12.5px] font-extrabold text-sr-gold-ink transition-transform duration-150 ${en ? 'motion-safe:group-hover:translate-x-0.5' : 'motion-safe:group-hover:-translate-x-0.5'}`}>
          {caseWordsFor(lang).readCase}
        </span>
      </div>
    </article>
  );
}

