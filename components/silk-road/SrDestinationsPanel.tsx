// ============================================================================
// Component: components/silk-road/SrDestinationsPanel.tsx
// The Silk Road header's Destinations panel: the same four regions, status
// tags and "start here" quiz card as components/nav/DestinationsPanel.tsx,
// from the same lib/nav.ts data, on navy with gold accents.
// ============================================================================
'use client';

import { shellCopy, type ShellLocale } from '@/lib/i18n/ru/shell';
import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from '@/navigation';
import Flag from '@/components/fa/Flag';
import { flagForLocale, sharedFlagForLocale } from '@/lib/fa/flags';
import { trackNav } from '@/lib/analytics';
import type { NavCopy } from '@/lib/nav';

export function SrStatusTag({ status }: { status: string }) {
  return (
    <span className="ms-2 inline-block rounded-full border border-sr-gold/50 px-2 align-[2px] text-xs leading-5 text-sr-gold">
      {status}
    </span>
  );
}

type Props = {
  id: string;
  nav: NavCopy;
  pathname: string;
  onNavigate: () => void;
  locale?: ShellLocale;
};

const linkFocus =
  'focus-visible:text-sr-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold';

export default function SrDestinationsPanel({ id, nav, pathname, onNavigate, locale = 'fa' }: Props) {
  const copy = shellCopy(locale);
  const rtl = copy.dir === 'rtl';
  const Arrow = rtl ? ArrowLeft : ArrowRight;
  const all = copy.allDestinations;
  // Flag names are Persian («پرچم کانادا»); beside an English label the flag is decoration only.
  const flagWrap = (el: React.ReactNode) => (rtl ? el : <span aria-hidden="true" className="flex shrink-0">{el}</span>);
  const click = (label: string, href: string, area: 'mega' | 'cta' = 'mega') => {
    trackNav({ locale, area, label, href });
    onNavigate();
  };

  return (
    <div id={id} className="rounded-sr-card border-t-2 border-sr-gold bg-sr-navy p-7 text-white shadow-2xl">
      <div className="grid grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.2fr)] gap-7">
        {nav.regions.map((region) => {
          const flag = sharedFlagForLocale(region.links, locale === 'fa' ? 'fa' : 'en');
          return (
            <div key={region.key} className="min-w-0">
              <p id={`${id}-${region.key}`} className="mb-3 flex items-center justify-between gap-2 border-b border-white/10 pb-2 text-xs font-bold text-sr-gold">
                <span className="flex items-center gap-2">
                  {flag && flagWrap(<Flag code={flag} className="h-3 w-auto shrink-0 text-white" />)}
                  {region.title}
                </span>
                <span className="text-white/60" aria-hidden="true">{region.links.length.toLocaleString(copy.numberLocale)}</span>
              </p>
              <ul aria-labelledby={`${id}-${region.key}`} className="flex flex-col gap-2">
                {region.links.map((l) => {
                  const own = !flag ? flagForLocale(l.href, locale === 'fa' ? 'fa' : 'en') : null;
                  const current = pathname === l.href;
                  return (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        aria-current={current ? 'page' : undefined}
                        onClick={() => click(l.label, l.href)}
                        className={`flex items-start gap-2 text-[15px] leading-snug transition-colors duration-150 hover:text-sr-gold ${linkFocus} ${
                          l.isNew || current ? 'text-sr-gold' : 'text-white/85'
                        }`}
                      >
                        {own && flagWrap(<Flag code={own} className="mt-[0.2em] h-4 w-auto shrink-0 text-white" />)}
                        <span>
                          {l.label}
                          {l.status && <SrStatusTag status={l.status} />}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}

        <div className="flex min-w-0 flex-col gap-4">
          <p className="border-b border-white/10 pb-2 text-xs font-bold text-sr-gold">{nav.start.title}</p>
          <div className="flex flex-col gap-3 rounded-sr-card bg-white/[0.06] p-5">
            <p className="font-sr text-lg font-bold leading-snug">{nav.start.quiz.title}</p>
            <p className="text-sm leading-relaxed text-white/75">{nav.start.quiz.body}</p>
            <Link
              href={nav.start.quiz.href}
              onClick={() => click(nav.start.quiz.action, nav.start.quiz.href, 'cta')}
              className="group inline-flex min-h-11 items-center gap-2 self-start rounded-full bg-sr-gold px-5 py-2.5 text-sm font-bold text-sr-navy transition-colors duration-150 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sr-gold"
            >
              {nav.start.quiz.action}
              <Arrow className={`h-4 w-4 transition-transform duration-150 ${rtl ? 'motion-safe:group-hover:-translate-x-0.5' : 'motion-safe:group-hover:translate-x-0.5'}`} aria-hidden="true" />
            </Link>
          </div>
          <ul className="flex flex-col gap-2">
            {/* /destinations is v2 only, so it is added here, not in lib/nav.ts (shared with the old header). */}
            {all && (
              <li>
                <Link href={all.href} onClick={() => click(all.menuLabel, all.href)} className={`text-[15px] font-bold text-white transition-colors duration-150 hover:text-sr-gold ${linkFocus}`}>
                  {all.menuLabel}
                </Link>
              </li>
            )}
            {nav.start.links.map((l) => (
              <li key={l.href}>
                <Link href={l.href} onClick={() => click(l.label, l.href)} className={`text-[15px] text-white/85 transition-colors duration-150 hover:text-sr-gold ${linkFocus}`}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
