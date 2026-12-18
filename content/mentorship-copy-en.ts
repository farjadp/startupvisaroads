// ============================================================================
// content/mentorship-copy-en.ts
// The English /mentorship words that changed on 17 Dec 2026, read by the live
// page and its v2 template. "A council of 12 specialists" was wrong: the core
// team is the list in content/team.ts, and other specialists join case by
// case (Farjad). The count is drawn from that list, never typed here.
// ============================================================================
import { coreTeamSizeEn } from './team';

export const MENTORSHIP_EN = {
  leadMark: () => `A core team of ${coreTeamSizeEn()}`,
  leadRest: ', plus a wider network of specialists who join case by case.',
  detail:
    'Each part of your startup, from technical feasibility to the financial model, is reviewed by someone who works in that field before a designated organization or evaluating body sees it.',
  rosterSub: 'The core team',
  networkTitle: 'Specialist network',
  networkIntro:
    'These specialists are not permanent staff. They join a case when it needs their field.',
  teamLink: 'Every member and how to reach them',
  coverage: [
    { title: 'Evaluation', body: 'Arash Raeitian checks whether your business concept would pass the evaluating body\'s tests for innovation and scalability.' },
    { title: 'Strategy', body: 'Farjad and Yazdan align your product roadmap with what North American customers will pay for.' },
    { title: 'Compliance', body: 'Mohsen and Erfan look at how the company and its deals are structured, to keep risk and regulatory problems down.' },
    { title: 'Execution', body: 'Pouria and Iman run timelines and milestones, and prepare investor introductions where they fit.' },
  ],
  closingTitle: 'Work with us.',
  closingBody: 'We review applications as they come in and take a limited number of founders at a time.',
} as const;
