// ============================================================================
// Component: components/silk-road/cases/SrCaseFeature.tsx
// The wide navy feature of the v2 case index (spec 13 §5c): the newest case
// of the current list, with route / outcome / type pills, the title link,
// three connected steps (ماجرا · حکم دادگاه · نتیجه — never «کار VisaRoads»
// on a court case) and the drawn docket mark in place of a photograph.
// Not a stretched link: the tabs are controls. Server shell, client tabs.
// ============================================================================
import React from 'react';
import Link from 'next/link';
import type { CaseListItem } from '@/lib/case-studies/public';
import { COPY, type Lang } from '@/components/case-studies/copy';
import { OutcomeMark } from '@/components/case-studies/Marks';
import SrDocketMark from './SrDocketMark';
import SrCaseSteps, { type CaseStep } from './SrCaseSteps';
import { caseWords, caseWordsFor, routeLabelFor } from './words';
import { focusGold } from '../journal/ui';
import SrLatin from '../guide/SrLatin';

/** The three steps, empty ones dropped (spec 13 §5c table). Pure, tested. */
export function featureSteps(item: Pick<CaseListItem, 'type' | 'steps' | 'outcome'>, lang: Lang = 'fa'): CaseStep[] {
  const t = COPY[lang];
  const words = lang === 'en' ? caseWordsFor('en') : caseWords;
  const titles = item.type === 'CLIENT_CASE' ? words.stepTitles.client : words.stepTitles.court;
  const third: string[] = [];
  if (item.type === 'FC_DECISION' && item.outcome) {
    third.push(t.outcomeLine[item.outcome]);
    if (t.outcomeNote[item.outcome]) third.push(t.outcomeNote[item.outcome]);
  }
  const out: CaseStep[] = [];
  if (item.steps.facts) out.push({ title: titles[0], lines: [item.steps.facts] });
  if (item.steps.held) out.push({ title: titles[1], lines: [item.steps.held] });
  if (third.length) out.push({ title: titles[2], lines: third });
  return out;
}

export default function SrCaseFeature({ item, lang = 'fa' }: { item: CaseListItem; /** `en`: the English index (live English labels, LTR). */ lang?: Lang }) {
  const t = COPY[lang];
  const en = lang === 'en';
  const w = caseWordsFor(lang);
  const loc = en ? 'en' : 'fa';
  const href = `/${loc}/case-studies/${item.slug}`;
  return (
    <article
      aria-labelledby="cs-feature-title"
      className="grid overflow-hidden rounded-sr-board bg-sr-mulberry text-white shadow-sr-panel lg:min-h-[368px] lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)]"
    >
      <div className="flex flex-col justify-between gap-[18px] px-5 py-[22px] md:px-[34px] md:py-[30px]">
        <div>
          <p className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-sr-saffron/55 bg-sr-saffron/20 px-3 py-1 text-xs font-extrabold text-sr-saffron-soft">{routeLabelFor(item.route, lang)}</span>
            {item.outcome && (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-sr-mist">
                <OutcomeMark outcome={item.outcome} lang={lang} />
              </span>
            )}
            <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-sr-mist">{item.type === 'FC_DECISION' ? t.courtBadge : t.clientBadge}</span>
          </p>
          <h2 id="cs-feature-title" className="mt-3 text-balance text-[23px] font-black leading-[1.35] md:text-[clamp(23px,2.3vw,30px)]">
            <Link href={href} className={`rounded-sm transition-colors duration-150 hover:text-sr-saffron-soft ${focusGold}`}>
              <SrLatin text={item.title} locale={loc} />
              <span aria-hidden="true" className="ms-2 text-sr-saffron">
                {en ? '→' : '←'}
              </span>
            </Link>
          </h2>
          {item.lesson && (
            <p className="mt-2.5 max-w-[60ch] text-[14.5px] font-semibold leading-[1.85] text-sr-mist">
              <SrLatin text={item.lesson} locale={loc} />
            </p>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <div className="rounded-sr-strip border border-white/[0.14] bg-sr-mulberry-deep/[0.66] px-4 pb-4 pt-3.5">
            {en ? <SrCaseSteps steps={featureSteps(item, 'en')} label={w.stepsLabel} dir="ltr" /> : <SrCaseSteps steps={featureSteps(item)} label={caseWords.stepsLabel} />}
          </div>
          <Link
            href={href}
            data-track="case_feature_more"
            className={`inline-flex min-h-11 items-center self-start rounded-sm text-[13px] font-extrabold text-sr-saffron transition-colors duration-150 hover:text-sr-saffron-soft hover:underline ${focusGold}`}
          >
            {w.readFull}
          </Link>
        </div>
      </div>
      <SrDocketMark id="cs-feature-docket" citation={item.citation} decisionDate={item.decisionDate} outcome={item.outcome} size="feature" {...(en ? { lang } : {})} />
    </article>
  );
}
