// ============================================================================
// Component: components/silk-road/SrMasthead.tsx
// The navy inner-page masthead (spec 01 §3‌ج row 1, Stitch 01 .vr-masthead):
// breadcrumb, h1, sub, an optional photograph at 42% under the masthead scrim,
// and the dotted gold arc along the foot. Shared: inner pages from 01 on.
// (The specialist guide's two-column masthead is guide/SrMasthead.tsx.)
//
// The arc is mirrored from Stitch so it runs right to left (foundation §5):
// the white origin sits at the start (right), the gold destination at the
// end (left). It draws once (900 ms) and the gold dot fades in after it;
// under reduced motion both are whole from the start. The photo settles
// 1 → 1.04 once (900 ms). CSS only, so nothing waits for hydration; the h1
// is never delayed.
//
// Variants (spec 05 §4, 06 §4): `band` (01, above); `cinema` (05: the photo
// fills 64% of the end side under the programme scrim, a gold arc runs from a
// white origin to a gold destination with a halo; below lg the photo is a
// band above the copy) and `inset` (06: the photo sits in a framed panel on
// the end side with its own arc). Both take `actions` (gold + ghost) and
// `meta` (a line under the buttons). `title` may be a node (a saffron word).
// ============================================================================
import React from 'react';
import Image from 'next/image';
import { Link } from '@/navigation';
import SrTrackedLink from './SrTrackedLink';
import { localeless } from '@/lib/silk-road/links';

const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron';
/** Stitch .vr-masthead-arc path, mirrored (x → 1440 − x) so the route runs right to left. */
const ARC_D = 'M 1330 88 Q 920 12, 520 62 T 110 34';
const dot = 'absolute -translate-x-1/2 -translate-y-1/2 rounded-full';

export type Crumb = { label: string; href?: string };

export type MastheadAction = { label: string; href: string };

const GOLD_BTN =
  'inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full bg-sr-saffron px-6 text-sm font-black text-sr-mulberry-deep transition-[background-color,transform] duration-150 hover:bg-sr-saffron-soft motion-safe:hover:-translate-y-px motion-safe:active:translate-y-0';
const GHOST_BTN =
  'inline-flex min-h-[46px] items-center justify-center rounded-full border-[1.5px] border-white/[0.42] px-6 text-sm font-extrabold text-white transition-colors duration-150 hover:border-sr-saffron hover:text-sr-saffron';

function Crumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="breadcrumb" className="text-[13px] font-bold text-sr-saffron-soft">
      <ol className="flex flex-wrap items-center gap-2">
        {crumbs.map((c, i) => (
          <React.Fragment key={c.label}>
            {i > 0 && (
              <li aria-hidden="true" className="opacity-55">
                /
              </li>
            )}
            <li>
              {c.href !== undefined ? (
                <Link href={localeless(c.href)} className={`inline-flex min-h-6 items-center rounded-sm transition-colors duration-150 hover:text-white hover:underline ${focusGold}`}>
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-white">
                  {c.label}
                </span>
              )}
            </li>
          </React.Fragment>
        ))}
      </ol>
    </nav>
  );
}

function Actions({ actions }: { actions: { primary: MastheadAction; secondary?: MastheadAction } }) {
  const { primary, secondary } = actions;
  const link = (a: MastheadAction, cls: string) =>
    a.href.startsWith('#') ? (
      <a href={a.href} className={`${cls} ${focusGold}`}>
        {a.label}
      </a>
    ) : (
      <SrTrackedLink href={a.href} area="cta" className={`${cls} ${focusGold}`}>
        {a.label}
      </SrTrackedLink>
    );
  return (
    <div className="mt-2 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
      {link(primary, GOLD_BTN)}
      {secondary && link(secondary, GHOST_BTN)}
    </div>
  );
}

/**
 * The cinema / inset arc (Stitch 05 .hw-arc, 06 .pr-arc): drawn from the white
 * origin (start side) to the gold destination (end side), then a halo rings out
 * once. Dot positions are the paths' end points as percentages of the viewBox.
 */
const STAGE_ARCS = {
  cinema: {
    viewBox: '0 0 1440 368',
    // Kept on the photo side (left of 30%) so it never crosses the copy from lg (1024) up.
    d: 'M 430 110 Q 330 60, 200 250',
    from: 'left-[29.86%] top-[29.89%]',
    to: 'left-[13.89%] top-[67.93%]',
  },
  // Below lg the cinema photo is a band above the copy; the arc rides on it (the motif stays in the first viewport at 390).
  band: {
    viewBox: '0 0 390 200',
    d: 'M 330 150 Q 220 40, 70 96',
    from: 'left-[84.62%] top-[75%]',
    to: 'left-[17.95%] top-[48%]',
  },
  inset: {
    viewBox: '0 0 480 224',
    d: 'M 430 165 Q 250 40, 72 86',
    from: 'left-[89.58%] top-[73.66%]',
    to: 'left-[15%] top-[38.39%]',
  },
} as const;

function StageArc({ id, kind, mirror = false }: { id: string; kind: keyof typeof STAGE_ARCS; mirror?: boolean }) {
  const a = STAGE_ARCS[kind];
  const [, , w, h] = a.viewBox.split(' ').map(Number);
  return (
    <div aria-hidden="true" className={mirror ? 'pointer-events-none absolute inset-0 -scale-x-100' : 'pointer-events-none absolute inset-0'}>
      <svg viewBox={a.viewBox} preserveAspectRatio="none" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="-20" y="-20" width={w + 40} height={h + 40}>
            <path d={a.d} pathLength={1} strokeDasharray="1" fill="none" stroke="white" strokeWidth="24" className="animate-sr-route [animation-duration:1400ms] motion-reduce:animate-none" />
          </mask>
        </defs>
        <path d={a.d} mask={`url(#${id}-mask)`} fill="none" strokeWidth="2.2" strokeDasharray="0.1 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-sr-saffron" />
      </svg>
      <span className={`${dot} ${a.from} h-2.5 w-2.5 bg-white`} />
      <span className={`${dot} ${a.to} h-7 w-7 border-[1.5px] border-sr-saffron/40 opacity-0 motion-safe:animate-sr-halo motion-safe:[animation-delay:1600ms] motion-reduce:hidden`} />
      <span className={`absolute -translate-x-1/2 -translate-y-1/2 ${a.to}`}>
        <span className="block h-[11px] w-[11px] rounded-full bg-sr-saffron motion-safe:animate-sr-fade motion-safe:[animation-delay:1400ms]" />
      </span>
    </div>
  );
}

/** cinema (05) and inset (06). */
function Stage({
  crumbs,
  title,
  titleId,
  sub,
  image,
  arc,
  variant,
  actions,
  meta,
  eyebrow,
  mirror,
}: {
  crumbs: Crumb[];
  title: React.ReactNode;
  titleId: string;
  sub?: string;
  image?: { key: string; alt: string };
  arc: boolean;
  variant: 'cinema' | 'inset';
  actions?: { primary: MastheadAction; secondary?: MastheadAction };
  meta?: React.ReactNode;
  eyebrow?: string;
  mirror?: boolean;
}) {
  const photo = image && (
    <Image
      src={`/fa/img/${image.key}.webp`}
      alt={image.alt}
      fill
      priority
      sizes={variant === 'cinema' ? '(min-width: 1024px) 64vw, 100vw' : '(min-width: 1024px) 40vw, 100vw'}
      className="object-cover object-[center_36%] motion-safe:animate-sr-zoom"
    />
  );
  const copy = (
    <div className="flex min-w-0 max-w-[610px] flex-col items-start gap-[14px]">
      <Crumbs crumbs={crumbs} />
      {eyebrow && <p className="text-xs font-extrabold text-sr-saffron-soft">{eyebrow}</p>}
      <h1 id={titleId} className="text-[34px] font-black leading-[1.22] text-white [text-wrap:balance] lg:text-[clamp(34px,4.1vw,50px)]">
        {title}
      </h1>
      {sub && <p className="max-w-[56ch] text-base leading-[1.9] text-white/90 [text-wrap:pretty]">{sub}</p>}
      {actions && <Actions actions={actions} />}
      {meta && <div className="mt-1 w-full">{meta}</div>}
    </div>
  );

  if (variant === 'cinema')
    return (
      <header className="relative isolate overflow-hidden border-b border-white/[0.18] bg-sr-mulberry-deep text-white">
        {/* Below lg: the photo as a band above the copy (spec 05 §7). Decorative copy of the image. */}
        {image && (
          <div aria-hidden="true" className="relative h-[200px] md:h-60 lg:hidden">
            <Image src={`/fa/img/${image.key}.webp`} alt="" fill sizes="100vw" className="object-cover object-[center_36%]" />
            <div className="absolute inset-0 bg-gradient-to-b from-sr-mulberry-deep/20 to-sr-mulberry-deep" />
            {arc && <StageArc id={`${titleId}-band`} kind="band" />}
          </div>
        )}
        {image && (
          <div className="absolute inset-y-0 end-0 -z-20 hidden w-[64%] opacity-[0.82] lg:block">{photo}</div>
        )}
        <div aria-hidden="true" className="absolute inset-0 -z-10 hidden bg-sr-programme-scrim lg:block" />
        {arc && (
          <div className="absolute inset-0 hidden lg:block">
            <StageArc id={titleId} kind="cinema" />
          </div>
        )}
        <div className="relative mx-auto flex max-w-sr-programme px-[5.5%] pb-11 pt-6 lg:min-h-[368px] lg:items-center lg:pt-10">{copy}</div>
      </header>
    );

  return (
    <header className="relative isolate overflow-hidden border-b border-white/[0.18] bg-sr-mulberry-deep text-white">
      <div className="mx-auto grid max-w-sr-programme grid-cols-1 items-center gap-10 px-[5.5%] pb-11 pt-6 lg:grid-cols-[1.15fr_.85fr] lg:pt-10">
        {copy}
        {image && (
          <div className="relative h-40 overflow-hidden rounded-sr-panel border border-white/[0.18] md:h-[200px] lg:h-[224px]">
            {photo}
            <div aria-hidden="true" className="absolute inset-0 bg-sr-programme-scrim opacity-80" />
            {arc && (
              <div className="absolute inset-0 hidden lg:block">
                <StageArc id={titleId} kind="inset" mirror={mirror} />
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}

export default function SrMasthead({
  crumbs,
  title,
  titleId,
  sub,
  image,
  arc = true,
  variant = 'band',
  actions,
  meta,
  eyebrow,
  mirror,
}: {
  crumbs: Crumb[];
  title: React.ReactNode;
  titleId: string;
  sub?: string;
  /** public/fa/img/<key>.webp; alt "" when the photo is decorative. */
  image?: { key: string; alt: string };
  arc?: boolean;
  variant?: 'band' | 'cinema' | 'inset';
  actions?: { primary: MastheadAction; secondary?: MastheadAction };
  /** A line under the buttons (positioning line, review date, the three-costs figure). */
  meta?: React.ReactNode;
  eyebrow?: string;
  /** Left-to-right pages (English): the inset arc runs from the start (left) to the end (right). Persian: unset. */
  mirror?: boolean;
}) {
  if (variant !== 'band') return <Stage {...{ crumbs, title, titleId, sub, image, arc, variant, actions, meta, eyebrow, mirror }} />;
  return (
    <header className="relative isolate overflow-hidden border-b border-white/[0.18] bg-sr-mulberry-deep text-white">
      {image && (
        <div aria-hidden={image.alt ? undefined : true} className="absolute inset-0 -z-20">
          <Image
            src={`/fa/img/${image.key}.webp`}
            alt={image.alt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_46%] opacity-[0.42] motion-safe:animate-sr-push"
          />
        </div>
      )}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-sr-masthead-scrim" />

      {arc && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16 opacity-[0.72] md:h-[88px] lg:h-28">
          <svg viewBox="0 0 1440 112" preserveAspectRatio="none" focusable="false" className="absolute inset-0 h-full w-full overflow-visible">
            <defs>
              <mask id={`${titleId}-arc`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="1480" height="152">
                <path d={ARC_D} pathLength={1} strokeDasharray="1" fill="none" stroke="white" strokeWidth="24" className="animate-sr-route [animation-delay:0ms] [animation-duration:900ms] motion-reduce:animate-none" />
              </mask>
            </defs>
            <path d={ARC_D} mask={`url(#${titleId}-arc)`} fill="none" strokeWidth="2.2" strokeDasharray="0.1 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" className="stroke-sr-saffron" />
          </svg>
          {/* Origin (1330, 88): white, unlabelled. Destination (110, 34): gold dot in its ring. */}
          <span className={`${dot} left-[92.36%] top-[78.57%] h-2 w-2 bg-white`} />
          <span className="absolute left-[7.64%] top-[30.36%] -translate-x-1/2 -translate-y-1/2">
            <span className="grid h-6 w-6 place-items-center rounded-full border-[1.5px] border-sr-saffron/35 motion-safe:animate-sr-fade motion-safe:[animation-delay:700ms]">
              <span className="h-2.5 w-2.5 rounded-full bg-sr-saffron" />
            </span>
          </span>
        </div>
      )}

      <div className="relative mx-auto flex max-w-sr-wide flex-col items-start gap-[14px] px-[5.5%] pb-20 pt-7 md:pb-24 md:pt-9 lg:pb-28">
        <Crumbs crumbs={crumbs} />
        <h1 id={titleId} className="max-w-[24ch] text-[34px] font-black leading-[1.2] text-white [text-wrap:balance] md:text-[clamp(34px,4.2vw,54px)]">
          {title}
        </h1>
        {sub && (
          <p className="max-w-[58ch] text-base leading-[1.8] text-white/90 [text-wrap:pretty] motion-safe:animate-[fadeUp_0.5s_cubic-bezier(0.22,1,0.36,1)_both]">
            {sub}
          </p>
        )}
      </div>
    </header>
  );
}
