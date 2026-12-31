// ============================================================================
// Component: components/silk-road/SrTeamRoster.tsx
// The seven real members from content/team.ts, in their order (spec 19 §4).
// `full` (/fa/team): monogram, name, role, location, direct lines.
// `compact` (/fa/about teaser): name, role, location; no contact lines.
// No photos, no credentials on a card (content/team.ts forbids invented ones).
// ============================================================================
import React from 'react';
import { MapPin } from 'lucide-react';
import { TEAM_MEMBERS, hasDirectLine, type TeamMember } from '@/content/team';
import { TEAM_RU } from '@/content/team.ru';
import TeamContactLinks from '@/components/TeamContactLinks';
import Reveal from '@/components/fa/motion/Reveal';

type Props = {
  variant: 'compact' | 'full';
  members?: TeamMember[];
  /** h2 on /en/team v2: the live English page has the names as h2. */
  nameLevel?: 'h2' | 'h3' | 'h4';
  /** English v2: the English name, role and location, and English contact labels. */
  locale?: 'fa' | 'en' | 'ru';
};

/**
 * Full roster cells on a 4 / 6 column grid (2 / 3 cards a row) so a short
 * last row sits centred instead of hanging at the start (QA 14 Dec).
 */
export function rosterCell(i: number, n: number): string {
  const c = ['sm:col-span-2'];
  const last = i === n - 1;
  const smCentred = last && n % 2 === 1;
  if (smCentred) c.push('sm:col-start-2');
  const lgStart = n % 3 === 1 && last ? 3 : n % 3 === 2 && i === n - 2 ? 2 : null;
  // Whole class names, so Tailwind's scanner sees them.
  if (lgStart) c.push(lgStart === 3 ? 'lg:col-start-3' : 'lg:col-start-2');
  else if (smCentred) c.push('lg:col-start-auto');
  return c.join(' ');
}

export default function SrTeamRoster({ variant, members = TEAM_MEMBERS, nameLevel = 'h3', locale = 'fa' }: Props) {
  const H = nameLevel;
  const full = variant === 'full';
  // ru: the English names with Russian roles and places (content/team.ru.ts).
  const en = locale !== 'fa';
  const role = (m: TeamMember) => (locale === 'ru' ? (TEAM_RU[m.id]?.role ?? m.role) : en ? m.role : m.roleFa);
  const place = (m: TeamMember) => (locale === 'ru' ? (TEAM_RU[m.id]?.location ?? m.location) : en ? m.location : m.locationFa);
  return (
    <ul className={`grid gap-[18px] ${full ? 'sm:grid-cols-4 lg:grid-cols-6' : 'sm:grid-cols-2 lg:grid-cols-4'}`}>
      {members.map((m, i) => (
        <li key={m.id} className={full ? rosterCell(i, members.length) : undefined}>
          <Reveal delay={i * 0.04} className="h-full">
            <div className={`flex h-full flex-col rounded-sr-panel border border-sr-line-light ${full ? 'bg-sr-blush-tint p-6' : 'bg-white p-5'}`}>
              <div className="flex items-start gap-3">
                {full && (
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-sr-row bg-sr-mulberry text-lg font-black text-sr-saffron">
                    {(en ? m.name : m.nameFa).charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <H className="text-[16.5px] font-black leading-[1.5] text-sr-mulberry">{en ? m.name : m.nameFa}</H>
                  <p className="text-[13.5px] font-bold leading-[1.7] text-sr-ink-muted">{role(m)}</p>
                </div>
              </div>
              {place(m) && (
                <p className="mt-3 flex items-center gap-1.5 text-[13.5px] text-sr-ink">
                  <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-sr-gold-ink" />
                  {place(m)}
                </p>
              )}
              {full && hasDirectLine(m) && (
                <div className="mt-auto pt-4">
                  <TeamContactLinks member={m} locale={locale} tone="silk" />
                </div>
              )}
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
