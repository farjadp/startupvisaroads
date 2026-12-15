// ============================================================================
// Component: components/silk-road/journal/SrArticleCard.tsx
// The magazine card (spec 09 §4, 10 §5e). One link per card: the title's
// anchor is stretched over the card (its ::after), so the picture and the
// arrow are not second and third links to the same URL; the focus ring is
// drawn on that ::after around the whole card. Every field is the article's
// own: title, excerpt, cover, category, computed reading time, createdAt.
//
// Variants
//   lead  (09) the newest article over its photo under the lead scrim
//   brief (09) the two notes beside it
//   row   (09) the latest stories, thumb at the start
//   grid  (10) archive cards; the list view is CSS on the parent's
//         data-view (group/view), so the HTML is the same in both views.
//         Below 480px every card is a list row (spec 10 §7).
//   result (16) a framed search row: thumb at the start, chip, countries,
//         reading time, title and two-line excerpt with the query's words
//         ink-marked (highlightRuns), date stamp and a decorative arrow.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import type { JournalArticle } from '@/lib/silk-road/journal';
import { countriesOfArticle, highlightRuns, minutesLabel } from '@/lib/silk-road/journal';
import SrLatin from '@/components/silk-road/guide/SrLatin';
import Flag from '@/components/fa/Flag';
import type { FlagCode } from '@/lib/fa/flags';
import SrCover from './SrCover';
import SrDateStamp from './SrDateStamp';
import { journalWords as w, stretched } from './ui';

type Variant = 'lead' | 'brief' | 'row' | 'grid' | 'result';

/**
 * Text with the query's words marked (spec 16 creative 1): a thin gold-ink
 * underline drawn like a pen mark, not a colour fill, so the cue is the line.
 */
function Marked({ text, q }: { text: string; q?: string }) {
  if (!q) return <SrLatin text={text} />;
  return (
    <>
      {highlightRuns(text, q).map((r, i) =>
        r.hit ? (
          <mark key={i} className="bg-transparent bg-[linear-gradient(theme(colors.sr.gold-ink),theme(colors.sr.gold-ink))] bg-[length:100%_1.5px] bg-bottom bg-no-repeat pb-px text-inherit">
            <SrLatin text={r.text} />
          </mark>
        ) : (
          <SrLatin key={i} text={r.text} />
        ),
      )}
    </>
  );
}

const titleLink = (light: boolean) =>
  `${stretched} ${light ? 'focus-visible:after:outline-sr-saffron' : 'focus-visible:after:outline-sr-navy'} transition-colors duration-150`;

export type CardCountry = { name: string; flag: FlagCode | null };

function Meta({ a, tone = 'light', stamp = true, countries }: { a: JournalArticle; tone?: 'light' | 'dark'; stamp?: boolean; countries?: CardCountry[] }) {
  const text = tone === 'dark' ? 'text-sr-saffron-soft' : 'text-sr-gold-ink';
  // On a category page every row has the same category: show the countries its tags name instead (spec 11 §5e).
  const label = countries ? null : a.category?.label;
  return (
    <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-extrabold ${text}`}>
      {countries && countries.length > 0 && (
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sr-blush-tint px-2.5 py-0.5 text-sr-navy">
          {countries.map((c) => c.flag && <Flag key={c.name} code={c.flag} className="h-3 w-[18px] rounded-[2px]" />)}
          {countries.map((c) => c.name).join(' و ')}
        </span>
      )}
      {label && <span>{label}</span>}
      {(label || (countries && countries.length > 0)) && <span aria-hidden="true">·</span>}
      <span>{minutesLabel(a.minutes)}</span>
      {stamp && <SrDateStamp date={a.date} iso={a.iso} tone={tone} className="ms-1" />}
    </p>
  );
}

export default function SrArticleCard({
  article: a,
  variant,
  headingLevel = 3,
  priority = false,
  eager = false,
  size = 'md',
  thumb,
  countries,
  highlight,
}: {
  article: JournalArticle;
  variant: Variant;
  headingLevel?: 2 | 3;
  priority?: boolean;
  eager?: boolean;
  /** row only: lg = the category page's larger row (thumb 204×126, title 20px; spec 11 §4). */
  size?: 'md' | 'lg';
  /** Grid only: `related` fixes the thumbnail at 136px (spec 12 related reading). */
  thumb?: 'related';
  /** row only: countries in place of the category label (spec 11 §5e). */
  countries?: CardCountry[];
  /** result only: the search whose words are marked in the title and excerpt. */
  highlight?: string;
}) {
  const H = headingLevel === 2 ? 'h2' : 'h3';
  const href = `/blog/${a.slug}`;
  const cover = (sizes: string, extra = {}) => (
    <SrCover src={a.coverImage} alt={a.title} categorySlug={a.category?.slug} categoryLabel={a.category?.label} minutes={a.minutes} sizes={sizes} priority={priority} eager={eager} {...extra} />
  );

  if (variant === 'lead')
    // Not an overlay (QA 14 Dec): covers print their own title, so the real title and excerpt sit on paper.
    // The picture runs the full card width over the text, as Stitch 09's full-bleed lead does (re-gate
    // 14 Dec). Beside the text, a 16:9 picture left a blank band under or over it whenever the text ran
    // taller (≈220px at 768, ≈265px at 1280 once the briefs stretched the card). The card and the journal
    // grid size rows to content (items-start), so nothing is stretched.
    return (
      <article className="group relative flex flex-col overflow-hidden rounded-[18px] border border-sr-line-light bg-white">
        {/* A 16:9 box the size of the picture (QA 14 Dec): no pale bands around it. */}
        {/* xl: 2:1, so the real title shows above the fold (≈900px) at 1280 (re-gate 14 Dec). */}
        <div className="aspect-[16/9] overflow-hidden bg-sr-blush xl:aspect-[2/1]">{cover('(min-width:1280px) 830px, (min-width:1024px) 60vw, 100vw')}</div>
        <div className="flex flex-col p-6 md:p-8">
          <p className="mb-3.5 self-start rounded-full bg-sr-saffron px-3 py-1 text-xs font-black text-sr-deep">{w.featuredBadge}</p>
          <H className="max-w-[30ch] text-[24px] font-black leading-[1.4] text-sr-navy [text-wrap:balance] md:text-[clamp(24px,2.3vw,30px)]">
            <Link href={href} className={`${titleLink(false)} group-hover:text-sr-gold-ink`}>
              <SrLatin text={a.title} />
            </Link>
          </H>
          {a.excerpt && (
            <p className="mt-3 line-clamp-2 max-w-[62ch] text-[15px] leading-[1.85] text-sr-ink">
              <SrLatin text={a.excerpt} />
            </p>
          )}
          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
            <Meta a={a} />
            {/* Visual only: the title link already covers the card. */}
            <span aria-hidden="true" className="inline-flex min-h-10 items-center rounded-full border border-sr-navy/40 px-4 text-[13px] font-extrabold text-sr-navy transition-colors duration-150 group-hover:border-sr-saffron group-hover:bg-sr-saffron group-hover:text-sr-deep">
              {w.readArticle} ←
            </span>
          </div>
        </div>
      </article>
    );

  if (variant === 'brief')
    return (
      <article className="group relative flex flex-col gap-2.5 border-b-[1.5px] border-sr-saffron pb-5 last:border-b-0 last:pb-0">
        <div className="aspect-[16/9] overflow-hidden rounded-sr-card border border-sr-line-light bg-sr-blush">
          {cover('(min-width:1024px) 400px, (min-width:768px) 50vw, 100vw')}
        </div>
        <Meta a={a} />
        <H className="text-lg font-black leading-[1.45] text-sr-navy">
          <Link href={href} className={`${titleLink(false)} group-hover:text-sr-gold-ink`}>
            <SrLatin text={a.title} />
          </Link>
        </H>
        {a.excerpt && (
          <p className="line-clamp-2 text-sm leading-[1.85] text-sr-ink-muted">
            <SrLatin text={a.excerpt} />
          </p>
        )}
      </article>
    );

  if (variant === 'row' && size === 'lg')
    return (
      <article className="group relative grid gap-3.5 border-b border-sr-line-light py-6 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-[22px] lg:grid-cols-[204px_minmax(0,1fr)]">
        <div className="aspect-[16/9] self-start overflow-hidden rounded-sr-card bg-sr-blush">{cover('(min-width:1024px) 204px, (min-width:640px) 160px, 100vw', { eager })}</div>
        <div className="flex min-w-0 flex-col gap-2">
          <Meta a={a} countries={countries} />
          <H className="text-lg font-black leading-[1.5] text-sr-navy sm:text-xl">
            <Link href={href} className={`${titleLink(false)} group-hover:text-sr-gold-ink`}>
              <SrLatin text={a.title} />
            </Link>
          </H>
          {a.excerpt && (
            <p className="line-clamp-2 text-sm leading-[1.85] text-sr-ink-muted max-[479px]:hidden">
              <SrLatin text={a.excerpt} />
            </p>
          )}
          <span aria-hidden="true" className="text-[13px] font-extrabold text-sr-navy transition-colors duration-150 group-hover:text-sr-gold-ink">
            {w.readArticle} ←
          </span>
        </div>
      </article>
    );

  if (variant === 'row')
    return (
      <article className="group relative grid grid-cols-[120px_minmax(0,1fr)] gap-3.5 border-b border-sr-line-light py-5 sm:grid-cols-[168px_minmax(0,1fr)] sm:gap-[22px]">
        <div className="aspect-[16/9] self-start overflow-hidden rounded-sr-card bg-sr-blush">{cover('(min-width:640px) 168px, 120px')}</div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <Meta a={a} />
          <H className="text-base font-black leading-normal text-sr-navy sm:text-[19px]">
            <Link href={href} className={`${titleLink(false)} group-hover:text-sr-gold-ink`}>
              <SrLatin text={a.title} />
            </Link>
          </H>
          {a.excerpt && (
            <p className="line-clamp-2 text-sm leading-[1.85] text-sr-ink-muted max-[479px]:hidden">
              <SrLatin text={a.excerpt} />
            </p>
          )}
        </div>
      </article>
    );

  if (variant === 'result') {
    const places = countriesOfArticle(a.tags);
    return (
      <article className="group relative grid gap-3.5 rounded-sr-strip border border-sr-line-light bg-white p-4 transition-[border-color,box-shadow] duration-150 hover:border-sr-gold-dark hover:shadow-sr-card sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-[18px] lg:grid-cols-[184px_minmax(0,1fr)]">
        <div className="aspect-[16/9] self-start overflow-hidden rounded-sr-row bg-sr-mist sm:aspect-auto sm:h-[110px] lg:h-[126px] [&_img]:transition-transform [&_img]:duration-500 motion-safe:group-hover:[&_img]:scale-[1.03]">
          {cover('(min-width:1024px) 184px, (min-width:640px) 160px, 100vw')}
        </div>
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {a.category && <span className="rounded-full bg-sr-blush-tint px-2.5 py-0.5 text-[11.5px] font-extrabold text-sr-gold-ink">{a.category.label}</span>}
            {places.length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sr-navy">
                {places.map((c) => c.flag && <Flag key={c.name} code={c.flag} className="h-3 w-[18px] rounded-[2px]" />)}
                {places.map((c) => c.name).join(' و ')}
              </span>
            )}
            <span className="text-xs font-bold text-sr-ink-muted">{w.minutesRead(minutesLabel(a.minutes).replace(' دقیقه', ''))}</span>
          </p>
          <H className="text-base font-black leading-[1.45] text-sr-navy sm:text-[17.5px]">
            <Link href={href} className={`${titleLink(false)} group-hover:text-sr-gold-ink`}>
              <Marked text={a.title} q={highlight} />
            </Link>
          </H>
          {a.excerpt && (
            <p className="line-clamp-2 text-[13.5px] leading-[1.7] text-sr-ink">
              <Marked text={a.excerpt} q={highlight} />
            </p>
          )}
          <p className="mt-auto flex items-center justify-between gap-3 border-t border-sr-mist pt-1.5 text-[12.5px]">
            <SrDateStamp date={a.date} iso={a.iso} />
            <span aria-hidden="true" className="text-base text-sr-navy transition-transform duration-150 motion-safe:group-hover:-translate-x-1">
              ←
            </span>
          </p>
        </div>
      </article>
    );
  }

  // grid (10): a list row below 480px; from 480 a grid card unless the parent's view is list.
  const asList = 'group-data-[view=list]/view:grid group-data-[view=list]/view:grid-cols-[160px_minmax(0,1fr)] group-data-[view=list]/view:gap-5 lg:group-data-[view=list]/view:grid-cols-[200px_minmax(0,1fr)] group-data-[view=list]/view:border-b group-data-[view=list]/view:py-[18px]';
  return (
    <article
      data-card=""
      className={`group relative grid h-full grid-cols-[120px_minmax(0,1fr)] gap-3.5 border-b border-sr-line-light pb-5 min-[480px]:flex min-[480px]:flex-col min-[480px]:gap-2.5 ${asList}`}
    >
      <div className={thumb === 'related' ? 'aspect-[16/9] self-start overflow-hidden rounded-sr-card border border-sr-line-light bg-sr-blush min-[480px]:aspect-auto min-[480px]:h-[136px] min-[480px]:rounded-sr-strip' : `aspect-[16/9] self-start overflow-hidden rounded-sr-card border border-sr-line-light bg-sr-blush min-[480px]:rounded-sr-strip`}>
        {cover(
          thumb === 'related'
            ? // Served at the displayed size (QA 14 Dec): 238px wide beside the article column at 1280.
              '(min-width:1024px) 240px, (min-width:680px) 45vw, (min-width:480px) 90vw, 120px'
            : '(min-width:1280px) 310px, (min-width:1024px) 30vw, (min-width:768px) 50vw, (min-width:480px) 50vw, 120px',
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {a.category && <p className="text-xs font-extrabold text-sr-gold-ink">{a.category.label}</p>}
        <H className="line-clamp-2 text-base font-black leading-[1.48] text-sr-navy min-[480px]:text-[17.5px]">
          <Link href={href} className={`${titleLink(false)} group-hover:text-sr-gold-ink`}>
            <SrLatin text={a.title} />
          </Link>
        </H>
        {a.excerpt && (
          <p className="line-clamp-2 text-sm leading-[1.8] text-sr-ink-muted max-[479px]:hidden">
            <SrLatin text={a.excerpt} />
          </p>
        )}
        <p className="mt-auto flex flex-wrap items-center gap-x-2.5 gap-y-1 pt-1 text-[12.5px] font-bold text-sr-ink-muted">
          <SrDateStamp date={a.date} iso={a.iso} />
          <span>{w.minutesRead(minutesLabel(a.minutes).replace(' دقیقه', ''))}</span>
          <span aria-hidden="true" className="ms-auto text-base text-sr-navy transition-transform duration-150 motion-safe:group-hover:-translate-x-1">
            ←
          </span>
        </p>
      </div>
    </article>
  );
}
