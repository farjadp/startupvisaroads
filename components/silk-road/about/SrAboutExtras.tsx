// ============================================================================
// Component: components/silk-road/about/SrAboutExtras.tsx
// The two bands template 19 adds to /fa/about inside SrPageLayout: the
// boundary card under the masthead, and the seven-member teaser before the
// FAQ. Live wording only (see ./words.ts).
// ============================================================================
import React from 'react';
import { Link } from '@/navigation';
import SrBoundaryCard from '../SrBoundaryCard';
import SrTeamRoster from '../SrTeamRoster';
import { outlinePill, textLink } from '../buttons';
import { aboutWords } from './words';

export function SrAboutBoundary() {
  return (
    <div className="border-b border-sr-line-light bg-sr-blush-tint px-4 py-8 md:px-[5.5%]">
      <SrBoundaryCard id="about-boundary" kicker={aboutWords.boundaryKicker} title={aboutWords.boundaryTitle} className="mx-auto max-w-sr-page">
        <a href="#s3" className={`${textLink} mt-1 text-sr-saffron-soft decoration-sr-saffron-soft hover:text-white focus-visible:outline-sr-saffron`}>
          {aboutWords.whyNot}
        </a>
      </SrBoundaryCard>
    </div>
  );
}

export function SrAboutTeam() {
  return (
    <section aria-labelledby="about-team" className="border-t border-sr-line-light bg-white px-4 py-12 md:px-[5.5%] md:py-14">
      <div className="mx-auto max-w-sr-wide">
        <h2 id="about-team" className="mb-5 text-[26px] font-black text-sr-mulberry">
          {aboutWords.teaserTitle}
        </h2>
        <SrTeamRoster variant="compact" />
        <p className="mt-6">
          <Link href="/team" className={outlinePill}>
            {aboutWords.allMembers}
          </Link>
        </p>
      </div>
    </section>
  );
}
