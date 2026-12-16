// ============================================================================
// Component: components/silk-road/SrIceHero.tsx
// The pale ("ice") masthead of the company and archive pages (Stitch 13
// .cs-mast, 19 .ab-hero, 21 .pt-hero, 22 .ct-hero): breadcrumb, a badge or
// kicker, the page's one h1, a lead, optional meta lines and buttons, and an
// aside (the sample pill on 13, the navy boundary card on 19, 21, 22).
// Server component. Crumbs use a navy focus ring (gold on blush fails 1.4.11);
// their hit area is stretched to 44px without moving the line.
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import { localeless } from '@/lib/silk-road/links';
import { focusNavy } from './journal/ui';

export type IceCrumb = { label: string; href?: string };

export default function SrIceHero({
  crumbs,
  badge,
  title,
  titleId,
  lead,
  meta,
  actions,
  aside,
  compact = false,
  wrap = 'page',
  crumbLabel = 'مسیر صفحه',
}: {
  crumbs: IceCrumb[];
  /** Kicker or chip above the h1 (live eyebrow text). */
  badge?: React.ReactNode;
  title: React.ReactNode;
  titleId: string;
  lead?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  /** 13: the compact archive masthead (pt 26 / pb 22, one row). */
  compact?: boolean;
  /** `page` 1160 (19, 21, 22) or `wide` 1240 (13). */
  wrap?: 'page' | 'wide';
  /** The breadcrumb nav's accessible name (English pages pass their own). */
  crumbLabel?: string;
}) {
  return (
    <section
      aria-labelledby={titleId}
      className={`border-b border-sr-line-light bg-sr-blush-tint px-[5.5%] ${compact ? 'pb-[22px] pt-[26px]' : 'pb-9 pt-8 md:pb-12 md:pt-10'}`}
    >
      <div
        className={`mx-auto grid gap-[18px] ${wrap === 'wide' ? 'max-w-sr-wide' : 'max-w-sr-page'} ${
          aside ? (compact ? 'lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end' : 'lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:items-center lg:gap-10') : ''
        }`}
      >
        <div className={`flex min-w-0 flex-col ${compact ? 'max-w-[760px] gap-1.5' : 'gap-3'}`}>
          <nav aria-label={crumbLabel} className="text-[13px] font-bold text-sr-gold-ink">
            <ol className="flex flex-wrap items-center gap-2">
              {crumbs.map((c, i) => (
                <React.Fragment key={c.label}>
                  {i > 0 && (
                    <li aria-hidden="true" className="text-sr-ink-muted">
                      /
                    </li>
                  )}
                  <li>
                    {c.href !== undefined ? (
                      <Link
                        href={localeless(c.href)}
                        className={`-mx-2 -my-3 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm px-2 py-3 transition-colors duration-150 hover:text-sr-mulberry hover:underline ${focusNavy}`}
                      >
                        {c.label}
                      </Link>
                    ) : (
                      <span aria-current="page" className="text-sr-mulberry">
                        {c.label}
                      </span>
                    )}
                  </li>
                </React.Fragment>
              ))}
            </ol>
          </nav>
          {badge && <div className="mt-1">{badge}</div>}
          <h1
            id={titleId}
            className={`font-black text-sr-mulberry ${compact ? 'max-w-[24ch] text-[clamp(28px,3vw,38px)] leading-[1.25]' : 'max-w-[22ch] text-[clamp(30px,3.6vw,46px)] leading-[1.3]'}`}
          >
            {title}
          </h1>
          {lead && <div className={`max-w-[62ch] text-[15px] leading-[1.85] text-sr-ink ${compact ? 'mt-1' : 'md:text-base'}`}>{lead}</div>}
          {meta && <div className="text-[13px] leading-[1.8] text-sr-ink-muted">{meta}</div>}
          {actions && <div className="mt-3 flex flex-wrap items-center gap-3">{actions}</div>}
        </div>
        {aside && <div className="min-w-0">{aside}</div>}
      </div>
    </section>
  );
}
