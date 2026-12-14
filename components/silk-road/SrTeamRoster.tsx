// ============================================================================
// Component: components/silk-road/SrTeamRoster.tsx
// The seven real members from content/team.ts, in their order (spec 19 §4).
// `full` (/fa/team): monogram, name, role, location, direct lines.
// `compact` (/fa/about teaser): name, role, location; no contact lines.
// No photos, no credentials on a card (content/team.ts forbids invented ones).
// ============================================================================
import React from 'react';
import { MapPin } from 'lucide-react';
import { TEAM_MEMBERS, type TeamMember } from '@/content/team';
import TeamContactLinks from '@/components/TeamContactLinks';
import Reveal from '@/components/fa/motion/Reveal';

type Props = {
  variant: 'compact' | 'full';
  members?: TeamMember[];
  nameLevel?: 'h3' | 'h4';
};

export default function SrTeamRoster({ variant, members = TEAM_MEMBERS, nameLevel = 'h3' }: Props) {
  const H = nameLevel;
  const full = variant === 'full';
  return (
    <ul className={`grid gap-[18px] sm:grid-cols-2 ${full ? 'lg:grid-cols-3' : 'lg:grid-cols-4'}`}>
      {members.map((m, i) => (
        <li key={m.id}>
          <Reveal delay={i * 0.04} className="h-full">
            <div className={`flex h-full flex-col rounded-sr-panel border border-sr-line-light ${full ? 'bg-sr-blush-tint p-6' : 'bg-white p-5'}`}>
              <div className="flex items-start gap-3">
                {full && (
                  <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-sr-row bg-sr-mulberry text-lg font-black text-sr-saffron">
                    {m.nameFa.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <H className="text-[16.5px] font-black leading-[1.5] text-sr-mulberry">{m.nameFa}</H>
                  <p className="text-[13.5px] font-bold leading-[1.7] text-sr-ink-muted">{m.roleFa}</p>
                </div>
              </div>
              {m.locationFa && (
                <p className="mt-3 flex items-center gap-1.5 text-[13.5px] text-sr-ink">
                  <MapPin aria-hidden="true" className="h-4 w-4 shrink-0 text-sr-gold-ink" />
                  {m.locationFa}
                </p>
              )}
              {full && (
                <div className="mt-auto pt-4">
                  <TeamContactLinks member={m} locale="fa" tone="silk" />
                </div>
              )}
            </div>
          </Reveal>
        </li>
      ))}
    </ul>
  );
}
