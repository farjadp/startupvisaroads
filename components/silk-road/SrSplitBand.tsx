// ============================================================================
// Component: components/silk-road/SrSplitBand.tsx
// The navy two-column band with a gold seam (spec 05 §5.3, Stitch
// .hw-resp-sec; spec 06 costs band). Static: an h2, one or two columns (a
// saffron h3, paragraphs, a list with saffron dots) and an optional aside.
// The seam grows top to bottom once when the band comes into view
// (SrInView, transform only); below lg it is a horizontal rule. The text
// never waits for JavaScript.
// Server component; SrInView is the only client part.
// ============================================================================
import React from 'react';
import SrInView from './guide/SrInView';
import SrLatin from './guide/SrLatin';

export type SplitColumn = {
  title?: string;
  body: React.ReactNode[];
  items?: React.ReactNode[];
};

export default function SrSplitBand({
  id,
  eyebrow,
  heading,
  headingId,
  intro,
  columns,
  aside,
  locale = 'fa',
}: {
  id?: string;
  eyebrow?: string;
  heading: string;
  headingId: string;
  intro?: string;
  columns: SplitColumn[];
  aside?: React.ReactNode;
  /** English: Latin text is not isolated (SrLatin). Persian default unchanged. */
  locale?: 'fa' | 'en';
}) {
  const col = (c: SplitColumn, k: number) => (
    <div key={k} className="min-w-0">
      {c.title && <h3 className="text-[21px] font-black leading-[1.4] text-sr-saffron">{c.title}</h3>}
      {c.body.map((b, i) => (
        <p key={i} className="mt-3 text-[15px] leading-[1.9] text-white/90">
          {typeof b === 'string' ? <SrLatin text={b} locale={locale} /> : b}
        </p>
      ))}
      {c.items && c.items.length > 0 && (
        <ul className="mt-4 flex list-none flex-col gap-2.5 p-0">
          {c.items.map((it, i) => (
            <li key={i} className="flex gap-3 text-sm leading-[1.85] text-white/[0.88]">
              <span aria-hidden="true" className="mt-[9px] h-[7px] w-[7px] shrink-0 rounded-full bg-sr-saffron" />
              <span className="min-w-0">{typeof it === 'string' ? <SrLatin text={it} locale={locale} /> : it}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <section id={id} aria-labelledby={headingId} className="scroll-mt-24 border-y border-white/[0.18] bg-sr-mulberry px-5 py-14 text-white md:px-8 lg:px-[5.5%]">
      <div className="mx-auto max-w-sr-programme">
        {eyebrow && <p className="text-xs font-extrabold text-sr-saffron-soft">{eyebrow}</p>}
        <h2 id={headingId} className="mt-1 text-[clamp(26px,3vw,36px)] font-black leading-[1.25] text-white">
          {heading}
        </h2>
        {intro && (
          <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.9] text-white/90">
            <SrLatin text={intro} locale={locale} />
          </p>
        )}
        <SrInView className={`mt-8 grid grid-cols-1 gap-8 ${columns.length > 1 ? 'lg:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] lg:gap-9' : ''}`}>
          {columns.length > 1 ? (
            <>
              {col(columns[0], 0)}
              <span aria-hidden="true" className="block h-px bg-gradient-to-l from-transparent via-sr-saffron to-transparent lg:h-auto lg:min-h-[180px] lg:w-px lg:origin-top lg:bg-gradient-to-b motion-safe:lg:scale-y-0 motion-safe:lg:group-data-[inview=true]/inview:animate-sr-route-y" />
              {col(columns[1], 2)}
            </>
          ) : (
            col(columns[0], 0)
          )}
        </SrInView>
        {aside && <div className="mt-8">{aside}</div>}
      </div>
    </section>
  );
}
