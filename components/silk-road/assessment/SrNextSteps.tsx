// ============================================================================
// Component: components/silk-road/assessment/SrNextSteps.tsx
// «ادامه‌ی مسیر» (07 Readiness frame .ra-next, spec 07-readiness-update §4):
// three equal white cards, each one link (whole card, one tab stop). Server
// component. Hover lifts 2px and fills the action bar navy; reduced motion
// keeps the colour only. Cards fade up on enter through Reveal.
// ============================================================================
import React from 'react';
import { ArrowLeft } from 'lucide-react';
import Reveal from '@/components/fa/motion/Reveal';
import SrTrackedLink from '../SrTrackedLink';

export type NextStep = { n: string; title: string; body: string; cta: string; href: string };

const CARD =
  'group flex w-full flex-col gap-3 rounded-sr-panel border border-sr-line-light bg-white px-5 py-[22px] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-sr-gold-dark hover:shadow-sr-card-hover active:translate-y-0 motion-reduce:transition-colors motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-mulberry md:px-[22px] md:py-5';

function Body({ it }: { it: NextStep }) {
  return (
    <>
              <span aria-hidden="true" className="grid h-[30px] w-[30px] place-items-center rounded-[9px] border border-sr-saffron/55 bg-sr-blush text-[12.5px] font-black text-sr-gold-ink">
                {it.n}
              </span>
              <span className="text-base font-black leading-[1.35] text-sr-mulberry">{it.title}</span>
              <span className="flex-1 text-[13.5px] leading-[1.75] text-sr-ink-muted">{it.body}</span>
              <span className="inline-flex min-h-11 w-full items-center justify-between gap-2 rounded-sr-row border border-sr-line-light bg-sr-blush-tint px-3.5 py-2.5 text-[13px] font-extrabold text-sr-mulberry transition-colors duration-200 group-hover:bg-sr-mulberry group-hover:text-white group-focus-visible:bg-sr-mulberry group-focus-visible:text-white">
                {it.cta}
                <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              </span>
    </>
  );
}

export default function SrNextSteps({ heading, note, items }: { heading: string; note?: string; items: NextStep[] }) {
  return (
    <section aria-labelledby="wp-next-heading" className="mx-auto max-w-sr-quiz">
      <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="wp-next-heading" className="text-lg font-black text-sr-mulberry">
          {heading}
        </h2>
        {note && <p className="text-[13px] font-semibold text-sr-ink-muted">{note}</p>}
      </div>
      <ul className="m-0 grid list-none items-stretch gap-3.5 p-0 md:grid-cols-3">
        {items.map((it, i) => (
          <Reveal as="li" key={it.n} delay={i * 0.05} className="flex">
            {it.href.startsWith('#') ? (
              // An anchor on this page: a plain link (the locale Link would send it to /fa#…).
              <a href={it.href} className={CARD}>
                <Body it={it} />
              </a>
            ) : (
              <SrTrackedLink href={it.href} area="page" label={it.title} className={CARD}>
                <Body it={it} />
              </SrTrackedLink>
            )}
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
