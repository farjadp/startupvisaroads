// ============================================================================
// Component: components/silk-road/assessment/SrWhichPath.tsx
// /fa/which-path with website v2 on (spec 07 §3 A). Server composition: the
// page's JSON-LD (passed in unchanged by the route), the intro band with the
// h1, the quiz desk, then the live atlas, comparison and eligibility
// widgets, restyled from outside with class remaps (their markup, data,
// links and anchors are not touched).
// ============================================================================
import React from 'react';
import RouteAtlas from '@/components/fa/RouteAtlas';
import RouteCompare from '@/components/fa/RouteCompare';
import Eligibility from '@/components/fa/Eligibility';
import Reveal from '@/components/fa/motion/Reveal';
import { SR_GREY_REMAP } from '../guide/remap';
import type { PathId } from '@/lib/fa/path-quiz';
import { page as finland } from '@/content/fa/europe-finland';
import { page as denmark } from '@/content/fa/europe-denmark';
import { page as netherlands } from '@/content/fa/europe-netherlands';
import { page as estonia } from '@/content/fa/europe-estonia';
import { page as italy } from '@/content/fa/europe-italy';
import { page as turkey } from '@/content/fa/turkey-tech-visa';
import { page as atlantic } from '@/content/fa/pnp-new-brunswick';
import { page as eb2niw } from '@/content/fa/usa-eb2-niw';
import { page as mentorship } from '@/content/fa/mentorship';
import { assessmentLabels as L } from '@/content/fa/silk-road-labels';
import SrQuizIntro from './SrQuizIntro';
import SrPathQuiz, { type QuizPhoto } from './SrPathQuiz';

/** Each result's photo is its guide's own hero image and alt (spec 07 §6, §10 Q5). */
const GUIDES: Record<PathId, { image?: string; imageAlt?: string }> = {
  finland, denmark, netherlands, estonia, italy, turkey, atlantic, eb2niw, 'too-early': mentorship,
};

function photos(): Partial<Record<PathId, QuizPhoto>> {
  const out: Partial<Record<PathId, QuizPhoto>> = {};
  for (const [k, g] of Object.entries(GUIDES) as [PathId, { image?: string; imageAlt?: string }][]) {
    if (g.image && g.imageAlt) out[k] = { src: `/fa/img/${g.image}.webp`, alt: g.imageAlt };
  }
  return out;
}

/**
 * The v1 widgets were drawn for the ink-on-paper site. Inside this wrapper
 * their fonts, ink, lime and greys read as Silk Road (fonts → Vazirmatn,
 * ink → mulberry, lime → saffron, greys → the AA muted ink).
 */
const WIDGET_REMAP = [
  '[--font-estedad:var(--font-sr-text)] [--font-vazir:var(--font-sr-text)]',
  SR_GREY_REMAP,
  String.raw`[&_.text-\[\#1a1a1a\]]:text-sr-mulberry`,
  String.raw`[&_.border-\[\#1a1a1a\]]:border-sr-mulberry`,
  String.raw`[&_.bg-\[\#1a1a1a\]]:bg-sr-mulberry`,
  String.raw`[&_.bg-\[\#CCFF00\]]:bg-sr-saffron`,
  String.raw`[&_.text-\[\#CCFF00\]]:text-sr-saffron`,
  String.raw`[&_.bg-\[\#F2F0E9\]]:bg-sr-blush-tint`,
  String.raw`[&_.text-\[\#F2F0E9\]]:text-sr-parchment`,
  // Design QA 14 Dec 2026: the compare table's sort buttons were 20px tall; 44px targets in v2.
  '[&_thead_button]:min-h-11',
  '[&_thead_button]:focus-visible:outline [&_thead_button]:focus-visible:outline-2 [&_thead_button]:focus-visible:outline-offset-2 [&_thead_button]:focus-visible:outline-sr-saffron',
].join(' ');

export default function SrWhichPath({ jsonLd }: { jsonLd: React.ReactNode }) {
  return (
    <div className="w-full overflow-x-clip bg-sr-blush font-sr text-sr-mulberry-ink">
      {jsonLd}
      <div className="px-4 pb-4 pt-5 md:px-[5.5%] lg:pt-7">
        <SrQuizIntro />
      </div>
      <div className="px-4 pb-[42px] md:px-[5.5%]">
        <SrPathQuiz photos={photos()} defaultPhoto={{ src: '/fa/img/which-path.webp', alt: L.defaultAlt }} />
      </div>
      <div className={`bg-white px-4 py-16 md:px-[5.5%] md:py-20 ${WIDGET_REMAP}`}>
        <Reveal className="mx-auto max-w-sr-desk">
          <RouteAtlas />
        </Reveal>
      </div>
      <div className={`px-4 pb-20 pt-4 md:px-[5.5%] ${WIDGET_REMAP}`}>
        <div className="mx-auto max-w-sr-desk">
          <RouteCompare />
          <Eligibility />
        </div>
      </div>
    </div>
  );
}
