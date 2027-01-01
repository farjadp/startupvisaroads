// ============================================================================
// Component: components/silk-road/guide/SrJourney.tsx
// A steps lead (`lead.type === 'steps'`) in the Stitch journey look (spec 03
// §5.5, .fi-journey-grid / .fi-stop), replacing the live StepLine on v2:
//   · up to 4 steps, lg+: equal cards, gap 48, a 44px gold-dark Persian
//     numeral and a 52px icon disc (first step a document, last a seal,
//     middle steps a saffron dot — no claims in icons), a gold rule behind;
//   · 5–7 steps, lg+: one row of stations, 44px numbered circles on a 2px
//     gold rule through their centres;
//   · below lg: a vertical rail on the start side, 40px circles, each card to
//     the inline end of its circle.
// The rule draws once on entry (from the start edge, or down on phones) and
// the cards rise in turn, 80 ms apart; final state under reduced motion and
// before the scroll (SrInView).
//
// `inactive` (paused or closed programme, spec §11): a dashed muted rule,
// dashed circles and the status stamp on the track — nothing reads as open.
// Labels stay <p> as in the live StepLine, so the heading outline is unchanged.
// ============================================================================
import React from 'react';
import { BadgeCheck, FileText } from 'lucide-react';
import { guideNum, type GuideLocale } from '@/content/silk-road/guide';
import SrStamp from '../SrStamp';
import SrInView from './SrInView';
import SrLatin from './SrLatin';

type Step = { label: string; who?: string; chip?: string };

const COLS: Record<number, string> = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4', 5: 'lg:grid-cols-5', 6: 'lg:grid-cols-6', 7: 'lg:grid-cols-7' };
/** The rule runs centre to centre: 1 / 2N of the row in from each end (Stitch: 16% for two cards). */
const INSET: Record<number, string> = {
  2: 'start-[16%] end-[16%]',
  3: 'start-[16.667%] end-[16.667%]',
  4: 'start-[12.5%] end-[12.5%]',
  5: 'start-[10%] end-[10%]',
  6: 'start-[8.333%] end-[8.333%]',
  7: 'start-[7.143%] end-[7.143%]',
};
const DELAY = ['[animation-delay:0ms]', '[animation-delay:80ms]', '[animation-delay:160ms]', '[animation-delay:240ms]', '[animation-delay:320ms]', '[animation-delay:400ms]', '[animation-delay:480ms]'];
const rise = 'group-data-[inview=true]/inview:[animation:fadeUp_0.5s_cubic-bezier(0.16,1,0.3,1)_both] motion-reduce:!animate-none';

export default function SrJourney({
  steps,
  caption,
  surface,
  inactive,
  locale = 'fa',
}: {
  steps: Step[];
  caption?: string;
  /** The stop's ground: cards go blush-tint on white, white on blush. */
  surface: 'white' | 'mist';
  /** Paused or closed programme: the drawn-out, dashed state and its stamp. */
  inactive?: { stamp: string; tone: 'paused' | 'closed' };
  /** English (LTR): Latin digits, the rule drawn from the left, «Step n». */
  locale?: GuideLocale;
}) {
  const en = locale !== 'fa'; // ru: the English layout
  const fa = (v: number | string) => guideNum(v, locale);
  const n = steps.length;
  const cards = n <= 4;
  const cardBg = surface === 'white' ? 'bg-sr-blush-tint' : 'bg-white';
  const ruleH = inactive
    ? 'border-t-2 border-dashed border-sr-ink-muted'
    : en
      ? 'h-0.5 bg-gradient-to-r from-sr-saffron to-sr-saffron-soft origin-left group-data-[inview=true]/inview:animate-sr-route-x motion-reduce:!animate-none'
      : 'h-0.5 bg-gradient-to-l from-sr-saffron to-sr-saffron-soft origin-right group-data-[inview=true]/inview:animate-sr-route-x motion-reduce:!animate-none';
  const ruleV = inactive
    ? 'border-s-2 border-dashed border-sr-ink-muted'
    : 'w-0.5 bg-gradient-to-b from-sr-saffron to-sr-saffron-soft origin-top group-data-[inview=true]/inview:animate-sr-route-y motion-reduce:!animate-none';
  const circle = inactive ? 'border-dashed border-sr-ink-muted' : 'border-sr-saffron';

  return (
    <SrInView as="figure" className="relative m-0">
      {caption && <figcaption className="mb-4 text-xs font-extrabold text-sr-ink-muted">{caption}</figcaption>}
      <ol className={`relative grid grid-cols-1 gap-3 ${COLS[n] ?? 'lg:auto-cols-fr lg:grid-flow-col'} ${cards ? 'lg:gap-12' : 'lg:gap-4'}`}>
        {/* lg+: the rule through the numerals (cards) or the station centres. */}
        <span aria-hidden="true" className={`absolute hidden lg:block ${cards ? 'top-11' : 'top-[21px]'} ${INSET[n] ?? 'start-[8%] end-[8%]'} ${ruleH}`} />
        {/* Below lg: the rail down the circle centres. */}
        <span aria-hidden="true" className={`absolute bottom-5 start-[19px] top-5 lg:hidden ${ruleV}`} />
        {inactive && (
          <span className="absolute -top-3 start-1/2 z-[2] hidden -translate-x-1/2 lg:block rtl:translate-x-1/2">
            <SrStamp tone={inactive.tone} small>
              {inactive.stamp}
            </SrStamp>
          </span>
        )}

        {steps.map((s, i) => {
          const first = i === 0;
          const last = i === n - 1;
          return (
            <li key={s.label} className={`relative ps-14 lg:ps-0 ${rise} ${DELAY[i] ?? ''}`}>
              {/* Below lg: the station circle on the rail. */}
              <span aria-hidden="true" className={`absolute start-0 top-3 z-[1] grid h-10 w-10 place-items-center rounded-full border-2 bg-white text-base font-black text-sr-mulberry lg:hidden ${circle}`}>
                {fa(i + 1)}
              </span>
              {/* lg+ stations (5–7 steps): the 44px circle above the label. */}
              {!cards && (
                <span aria-hidden="true" className={`relative z-[1] mx-auto mb-3 hidden h-11 w-11 place-items-center rounded-full border-2 bg-white text-base font-black text-sr-mulberry lg:grid ${circle}`}>
                  {fa(i + 1)}
                </span>
              )}
              <div
                className={`relative z-[1] flex flex-col gap-1.5 rounded-sr-panel border border-sr-line-light px-5 py-4 ${cardBg} ${
                  cards ? 'lg:gap-3 lg:px-[30px] lg:py-7' : 'lg:items-center lg:gap-1 lg:border-0 lg:bg-transparent lg:p-0 lg:text-center'
                }`}
              >
                {cards && (
                  <div aria-hidden="true" className="hidden items-center justify-between gap-4 lg:flex">
                    <span className={`text-[44px] font-black leading-none ${inactive ? 'text-sr-ink-muted' : 'text-sr-gold-dark'}`}>{fa(String(i + 1).padStart(2, '0'))}</span>
                    <span className={`grid h-[52px] w-[52px] place-items-center rounded-full border-[1.5px] bg-white text-sr-mulberry ${circle}`}>
                      {first ? (
                        <FileText className="h-6 w-6" strokeWidth={1.8} />
                      ) : last ? (
                        <BadgeCheck className="h-6 w-6" strokeWidth={1.8} />
                      ) : (
                        <span className={`h-2.5 w-2.5 rounded-full ${inactive ? 'bg-sr-ink-muted' : 'bg-sr-saffron'}`} />
                      )}
                    </span>
                  </div>
                )}
                {en ? <span className="sr-only">{`Step ${i + 1}: `}</span> : <span className="sr-only">مرحله‌ی {fa(i + 1)}: </span>}
                <p className={`font-black leading-[1.5] text-sr-mulberry ${cards ? 'text-lg lg:text-[21px]' : 'text-base lg:text-sm lg:font-extrabold'}`}>
                  <SrLatin text={s.label} locale={locale} />
                </p>
                {s.who && (
                  <p className={`leading-[1.75] ${cards ? 'text-sm text-sr-mulberry-ink' : 'text-[13px] text-sr-mulberry-ink lg:text-xs lg:text-sr-ink-muted'}`}>
                    <SrLatin text={s.who} locale={locale} />
                  </p>
                )}
                {s.chip && (
                  <span className="mt-0.5 w-fit rounded-full bg-sr-saffron/[0.22] px-2.5 py-0.5 text-xs font-extrabold leading-[1.8] text-sr-mulberry">
                    <SrLatin text={s.chip} locale={locale} />
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </SrInView>
  );
}
