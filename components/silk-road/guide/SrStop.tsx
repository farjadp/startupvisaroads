// ============================================================================
// Component: components/silk-road/guide/SrStop.tsx
// One numbered stop of the programme page (spec 03 §5.5–5.7) in the Stitch
// .fi-section look: 72px rhythm, white and blush grounds in turn, the
// numeral box, «بخش i از N», the live h2 verbatim and the task line with
// its tick. Completion is the live FaStop (half in view for 1.5 s, or a fold
// opened), so the rail and the closing flag work as today.
//
// What changes with the design, not the words:
//   · a steps lead draws as the journey (SrJourney), not the StepLine;
//   · the first requirements stop is the work grid: the stop's own text on
//     the start side, the ruled self-check paper (SrPaperCheck) beside it;
//   · the «نقش ما» stop pairs its text with the clipped manuscript
//     (SrManuscript), unless the programme is paused or closed;
//   · the callout is a mulberry-deep slab.
// Every paragraph, bullet, table, figure, timeline, checklist and step
// walker of the live stop is here, folded exactly where the live page folds.
// ============================================================================
import React from 'react';
import type { FaPage, FaSection } from '@/lib/fa/content';
import { guideCopy, guideNum, type GuideLocale } from '@/content/silk-road/guide';
import { isCheckStop, isRoleStop, shortLabel, stepsOf, words } from '@/lib/silk-road/guide';
import { FaStop, FaTick, FaSteps } from '@/components/fa/FaRoute';
import { KeyFacts, FigureBlock, Terms, Choice, Timeline, Lead } from '@/components/fa/Blocks';
import { Detail } from '@/components/guide/visual';
import Visual from '@/components/fa/Visual';
import DataTable from '@/components/fa/DataTable';
import Checklist from '@/components/fa/motion/Checklist';
import { home } from '@/content/fa/home';
import SrJourney from './SrJourney';
import SrPaperCheck from './SrPaperCheck';
import SrManuscript from './SrManuscript';
import SrLatin from './SrLatin';

const PROSE = 'max-w-[68ch] space-y-4 text-base leading-[1.95] text-sr-mulberry-ink';

export type StopMode = {
  /** This stop carries the self-check (live rule) — and is it the first such stop? */
  check: 'paper' | 'inline' | null;
  /** Show the manuscript beside the «نقش ما» stop. */
  manuscript: boolean;
  /** Paused or closed programme: journeys draw in their inactive state. */
  inactive?: { stamp: string; tone: 'paused' | 'closed' };
};

export function stopModes(page: FaPage, selfCheck: boolean, services: boolean, inactive?: StopMode['inactive']): StopMode[] {
  let paperUsed = false;
  return page.sections.map((s) => {
    const steps = stepsOf(s);
    const isCheck = !steps && isCheckStop(s, selfCheck);
    let check: StopMode['check'] = null;
    if (isCheck) {
      check = paperUsed ? 'inline' : 'paper';
      paperUsed = true;
    }
    return { check, manuscript: services && isRoleStop(s), inactive };
  });
}

export default function SrStop({
  s,
  i,
  total,
  mode,
  pagePath,
  widget,
  counter = true,
  bulletList,
  locale = 'fa',
}: {
  s: FaSection;
  i: number;
  total: number;
  mode: StopMode;
  pagePath: string;
  widget?: React.ReactNode;
  /** «بخش n از N» and the numeral box; off when the heading carries its own number (spec 04 §6.5). */
  counter?: boolean;
  /** Renders the bullets instead of the plain list (the cost list, spec 04 §5.6); same words. */
  bulletList?: (bullets: string[]) => React.ReactNode;
  /**
   * English (the English v2 guide): its words from content/silk-road/guide.ts,
   * Latin digits, the English blocks; numbered bullets stay a list, as on the
   * live English guide (the step walker is Persian).
   */
  locale?: GuideLocale;
}) {
  const en = locale !== 'fa'; // ru: the English layout
  const c = guideCopy(locale).stop;
  const fa = (n: number | string) => guideNum(n, locale);
  const lang = en ? ({ lang: 'en' } as const) : {};
  // Russian: the blocks with their own labels (key figures, choice, table, checklist) take Russian ones.
  const blockLang = locale === 'ru' ? ({ lang: 'ru' } as const) : lang;
  const id = `s${i + 1}`;
  const steps = en ? null : stepsOf(s);
  const [lead, ...rest] = s.body;
  const check = mode.check !== null;
  const bullets = !steps && !check && s.bullets ? s.bullets : [];
  const restWords = words(rest.join(' ')) + words(bullets.join(' '));
  // A cost list is itself a fold (each item opens), so it is not folded again…
  // …nor is a section with no lead paragraph: folding it would leave only its heading.
  const fold = restWords > 60 && !bulletList && !!lead;
  const task = s.lead || widget ? c.task.visual : check ? c.task.check : steps ? c.task.steps : c.task.read;
  const white = i % 2 === 1;
  const surface = white ? 'silk' : 'paper';
  const paper = mode.check === 'paper' && s.bullets ? <SrPaperCheck stopId={id} items={s.bullets} headingId={`${id}-paper`} /> : null;
  const inlineCheck =
    mode.check === 'inline' && s.bullets ? (
      <SrPaperCheck stopId={id} items={s.bullets} headingId={`${id}-paper`} heading={false} />
    ) : null;
  const side = paper ?? (mode.manuscript ? <SrManuscript items={home.service.items} cta={home.service.cta} /> : null);

  const detail = (
    <div className={PROSE}>
      {rest.map((p, j) => (
        <p key={j}>
          <SrLatin text={p} locale={locale} />
        </p>
      ))}
      {bullets.length > 0 && bulletList && bulletList(bullets)}
      {bullets.length > 0 && !bulletList && (
        <ul className="space-y-2.5">
          {bullets.map((b, j) => (
            <li key={j} className="flex gap-3">
              <span className="mt-[0.8em] h-1.5 w-1.5 shrink-0 rounded-full bg-sr-saffron" aria-hidden="true" />
              <span>
                <SrLatin text={b} locale={locale} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const leadP = lead && (
    <p className="mb-8 max-w-[68ch] border-s-[3px] border-sr-saffron ps-4 text-[1.0625rem] leading-[1.95] text-sr-mulberry md:text-[1.1rem]">
      <SrLatin text={lead} locale={locale} />
    </p>
  );

  const callout = s.callout && (
    <aside className="mt-6 max-w-[68ch] rounded-sr-panel bg-sr-mulberry-deep p-6 text-sr-parchment md:p-7">
      <p className="text-lg font-bold leading-[1.85] [text-wrap:pretty] md:text-xl">
        <SrLatin text={s.callout} locale={locale} />
      </p>
    </aside>
  );

  const extras = (
    <>
      {steps && <FaSteps stopId={id} steps={steps} />}
      {inlineCheck}
      {s.timeline && (
        <div className="mt-6">
          <Timeline timeline={s.timeline} />
        </div>
      )}
      {s.choice && (
        <div className="mt-6">
          <Choice choice={s.choice} {...blockLang} />
        </div>
      )}
      {s.checklist && (
        <div className="mt-6 max-w-[68ch]">
          <Checklist list={s.checklist} storageKey={`${en ? locale : 'fa'}-checklist:${pagePath}:${s.checklist.title}`} {...blockLang} />
        </div>
      )}
    </>
  );

  const leadVisual =
    widget ??
    (s.lead ? (
      s.lead.type === 'steps' ? (
        <SrJourney steps={s.lead.steps} caption={s.lead.caption} surface={white ? 'white' : 'mist'} inactive={mode.inactive} {...(en ? { locale } : {})} />
      ) : (
        <Lead lead={s.lead} surface={surface} {...lang} />
      )
    ) : null);

  const body = leadVisual ? (
    <>
      <div className="mb-8">{leadVisual}</div>
      {leadP}
      {(rest.length > 0 || bullets.length > 0 || steps || inlineCheck || s.keyFacts || s.figure || s.visual || s.table || s.terms || s.timeline || s.choice || s.checklist || s.callout) && (
        <Detail lang={locale === 'fa' ? 'fa' : 'en'} minutes={(restWords + words(s.callout ?? '')) / 200}>
          {s.keyFacts && (
            <div className="max-w-[68ch]">
              <KeyFacts facts={s.keyFacts} {...blockLang} />
            </div>
          )}
          {s.figure && <FigureBlock figure={s.figure} />}
          {s.visual && <Visual visual={s.visual} {...lang} />}
          {s.table && (
            <div className="mb-8 max-w-[68ch]">
              <DataTable table={s.table} {...blockLang} />
            </div>
          )}
          {s.terms && (
            <div className="mb-8">
              <Terms terms={s.terms} />
            </div>
          )}
          {(rest.length > 0 || bullets.length > 0) && <div className="mb-6">{detail}</div>}
          {extras}
          {callout}
        </Detail>
      )}
    </>
  ) : (
    <>
      {s.keyFacts && (
        <div className="max-w-[68ch]">
          <KeyFacts facts={s.keyFacts} {...blockLang} />
        </div>
      )}
      {leadP}
      {s.figure && <FigureBlock figure={s.figure} />}
      {s.visual && <Visual visual={s.visual} {...lang} />}
      {s.table && (
        <div className="mb-8 max-w-[68ch]">
          <DataTable table={s.table} {...blockLang} />
        </div>
      )}
      {s.terms && (
        <div className="mb-8">
          <Terms terms={s.terms} />
        </div>
      )}
      {rest.length > 0 || bullets.length > 0 ? (
        fold ? (
          <details className="group mb-6 max-w-[68ch]">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-3 rounded-full font-bold text-sr-mulberry focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sr-mulberry [&::-webkit-details-marker]:hidden">
              <span
                className="grid h-7 w-7 place-items-center rounded-full bg-sr-saffron/25 text-base text-sr-mulberry transition-transform duration-200 group-open:rotate-45 motion-reduce:transition-none"
                aria-hidden="true"
              >
                +
              </span>
              <span className="group-open:hidden">
                {c.more[0]}
                {fa(Math.max(1, Math.round(restWords / 200)))}
                {c.more[1]}
              </span>
              <span className="hidden group-open:inline">{c.close}</span>
            </summary>
            <div className="pt-5">{detail}</div>
          </details>
        ) : (
          <div className="mb-6">{detail}</div>
        )
      ) : null}
      {extras}
      {callout}
    </>
  );

  return (
    <FaStop
      id={id}
      message={c.donePrefix === null ? c.doneMessage : `${c.donePrefix}${shortLabel(s.heading)}`}
      className={`scroll-mt-[136px] border-b border-sr-line-light px-5 py-14 md:px-8 md:py-[72px] lg:px-[5.5%] ${white ? 'bg-white' : 'bg-sr-blush'}`}
    >
      <div className="mx-auto max-w-sr-programme">
        {/* Stop head: numeral box, eyebrow, h2 (live, verbatim), task line. */}
        <div className={`mb-8 grid gap-x-5 gap-y-2 md:mb-9 ${counter ? 'grid-cols-[auto_minmax(0,1fr)]' : 'grid-cols-1'}`}>
          {counter && (
            <>
              <span
                aria-hidden="true"
                className="row-span-3 mt-1 h-fit rounded-sr-row border border-sr-mulberry/20 bg-white px-2 py-1 text-xs font-black text-sr-mulberry"
              >
                {fa(String(i + 1).padStart(2, '0'))}
              </span>
              <span className="text-xs font-extrabold text-sr-ink-muted">
                {c.counter[0]}
                {fa(i + 1)}
                {c.counter[1]}
                {fa(total)}
              </span>
            </>
          )}
          <h2 id={`${id}-q`} className="max-w-4xl text-[clamp(26px,3.4vw,42px)] font-black leading-[1.35] text-sr-mulberry [text-wrap:balance]">
            <SrLatin text={s.heading} locale={locale} />
          </h2>
          <span className="inline-flex items-center gap-2 text-xs text-sr-ink-muted">
            <FaTick id={id} />
            {task}
          </span>
        </div>

        {side ? (
          // .fi-work-grid: the stop's own text, and the paper or the manuscript beside it.
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-start">
            <div className="min-w-0">{body}</div>
            <div className="min-w-0">{side}</div>
          </div>
        ) : (
          body
        )}
      </div>
    </FaStop>
  );
}
