// ============================================================================
// content/about-en.ts
// The English /about words, read by the live page (v1) and its website v2
// template (components/silk-road/company-en/SrAboutEn.tsx) so both say the
// same thing. Rewritten 17 Dec 2026 at Farjad's request: the typo
// "VsiaRoads" is gone, and so are the unsourced claims ("we turn down 40% of
// applicants", "the top 1% of applications", "a multi-million dollar exit",
// "direct lines to incubator directors"). Who we are follows BRAND_FACTS in
// lib/autopilot/inventory.ts: exited founders, investment bankers and
// grant-committee members, not lawyers. No figures on this page.
// ============================================================================

export const ABOUT_EN = {
  heroBelief: 'We believe that exceptional talent should be',
  heroBeliefMark: 'geography-agnostic',
  heroPremise:
    'VisaRoads started from one idea. Immigration systems for founders are built to filter, and to get through, your business has to hold up when a committee looks at it closely. We help founders build that business case: the plan, the numbers and the reasoning behind them.',

  origin: [
    'We kept seeing the same gap in how founders were prepared. Immigration law firms were good at filing forms, but few of them understood venture capital.',
    'Founders were turned down because their business models could not answer the financial questions that designated organizations ask. The forms were usually fine.',
  ],
  originCallout:
    'We built VisaRoads to fill that gap. We are not lawyers or licensed immigration consultants. We are exited founders, investment bankers and grant-committee members, and we work on the business side of a case.',

  founderStory: [
    'My journey began in 2004 in IT, but code was never enough. I studied anthropology because I saw that products are built on relationships with people as much as on servers.',
    'That mix of technical precision and attention to people shaped how I work. Consulting for the Ministry of Industry and serving as CTO for the Iranian Investment Group taught me how large systems operate. My heart was always in startups, though.',
  ],
  failures:
    'I founded HoFin (fintech and health) and OrganicHub. I learned the hard way that a good product without a legal structure or a capital strategy fails. I lost deals because I didn\'t understand how venture capital works.',
  success:
    'I turned those lessons into a method. VisaRoads came out of my own migration: I saw an immigration industry full of paperwork and short on strategy, and I wanted to fix that.',
  quote: 'Whether I am mentoring a first-time founder or reviewing a company\'s growth plan, the job is the same:',
  quoteMark: 'close the gap between technical skill and what the market will pay for.',

  code: [
    { title: 'Precision', body: 'We don\'t guess. Every claim in your business plan should trace back to market data you can check, with its source cited.' },
    {
      title: 'Access',
      body: 'We tell you which designated organizations and evaluating bodies fit your business, and how they assess it. We don\'t sell special access: these bodies are independent and publish how to apply.',
    },
    { title: 'Integrity', body: 'If we don\'t think your case can work, we tell you in the first conversation, and we don\'t take your money.' },
    { title: 'Excellence', body: 'Good enough is not the bar. We aim for a file that answers the committee\'s questions before they ask them.' },
  ],

  leadership:
    'Our team has sat on both sides of the table: as founders looking for funding, and as committee members deciding who gets a grant.',
  leadershipLink: 'How the mentorship works',

  closingTitle: 'Join the ranks.',
  closingBody: 'We take on new clients after a first conversation. Tell us about your project.',
  closingCta: 'Submit Application',

  // v2 only (template 19 bands).
  boundaryKicker: 'A product of Ashavid · Newmarket',
  boundaryTitle: 'We are not immigration lawyers. We prepare you for the evaluation.',
  boundaryLink: 'Why we are not lawyers ↓',
  whyTitle: 'Why we are not lawyers',
  why: [
    'In Canada, only a licensed lawyer or a licensed immigration consultant (RCIC) may represent you on an immigration application for a fee. We don\'t do that, and we don\'t claim to. Other countries set their own rules on who may represent you. Where a licensed professional is required, they file and we prepare the business.',
    'In practice you have two people on your side, each in their own place. We work before the support letter or the evaluation: the business, the application package and the interview. The lawyer or consultant works after it: the forms and the government file.',
    'It also means we have no reason to push a weak case forward. When a route is wrong for you, we say so, because our work is the assessment, not the filing.',
  ],
  teamTitle: 'The core team',
  teamAll: 'Every member and how to reach them',
} as const;
