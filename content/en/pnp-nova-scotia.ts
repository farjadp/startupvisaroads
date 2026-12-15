// ============================================================================
// content/en/pnp-nova-scotia.ts
// /en/pnp/nova-scotia — NSNP Entrepreneur stream. Every figure checked on
// liveinnovascotia.com and the September 2026 guide on 2026-10-12 (see
// `sources`). No VisaRoads price appears here, by rule.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';

export const page: FaPage = {
  path: '/pnp/nova-scotia',
  title: 'Nova Scotia Entrepreneur Stream (NSNP) 2026: Requirements and Draws',
  description:
    'NSNP Entrepreneur stream in 2026: $600,000 net worth ($400,000 outside Halifax), $150,000 investment ($100,000 outside), CLB 5, a year of running the business before nomination, and the 2026 draw scores.',
  keywords: [
    'nova scotia entrepreneur stream',
    'nova scotia entrepreneur stream draw',
    'nsnp entrepreneur requirements',
    'nova scotia graduate entrepreneur',
    'nova scotia business immigration',
  ],
  updated: '2026-10-12',
  image: 'nova-scotia',
  imageAlt: "The white Peggy's Cove lighthouse on granite rocks on Nova Scotia's Atlantic coast",
  entity: {
    name: 'Nova Scotia Nominee Program — Entrepreneur stream',
    provider: 'Government of Nova Scotia',
    country: 'Canada',
  },
  facts: [
    { label: 'Minimum net worth', value: 'CAD 600,000', note: 'CAD 400,000 outside Halifax Regional Municipality' },
    { label: 'Minimum investment', value: 'CAD 150,000', note: 'CAD 100,000 outside Halifax Regional Municipality' },
    { label: 'Ownership', value: 'At least one third' },
    { label: 'Language', value: 'CLB 5', note: 'all four skills' },
    { label: 'Operation before nomination', value: '1 full year' },
    { label: 'Latest draw', value: '23 July 2026', note: '9 invitations, lowest score 101' },
  ],
  hero: {
    eyebrow: 'Canada · Nova Scotia · NSNP Entrepreneur',
    headline: 'Nova Scotia: run the business for a year, then ask to stay',
    sub: 'Nova Scotia invites a handful of entrepreneurs at a time, ranked by points, and nominates them only after a full year of running a real business in the province. Choosing a location outside Halifax lowers both thresholds and earns points. We help you choose the business, build the plan and get ready for the interview.',
    cta: { label: 'See whether Nova Scotia fits your profile', href: '/contact' },
  },

  sections: [
    {
      heading: 'What is the Nova Scotia Entrepreneur stream?',
      body: [
        'The Entrepreneur stream of the Nova Scotia Nominee Program (NSNP) is for experienced business owners and senior managers who want to start or buy a business in Nova Scotia. You come on a work permit, run the business for at least a year under a Business Performance Agreement, and then ask the province to nominate you for permanent residence.',
        'The stream is open by invitation only: you submit an Expression of Interest and Nova Scotia invites the highest-scoring candidates. In February 2026 the NSNP went from ten streams to four, and the former International Graduate Entrepreneur stream was folded into the Entrepreneur guide.',
      ],
    },
    {
      heading: 'Entrepreneur stream requirements',
      body: ['From the official Entrepreneur guide (September 2026):'],
      bullets: [
        'Net worth of at least CAD 600,000, or CAD 400,000 if the business is outside Halifax Regional Municipality (HRM).',
        'An investment of at least CAD 150,000, or CAD 100,000 outside HRM.',
        'At least one third of the equity of the business.',
        'In the last 10 years, at least 3 years as a business owner with at least one third ownership, or more than 5 years as a senior manager.',
        'CLB 5 in speaking, listening, reading and writing; at least 21 years old; the equivalent of a Canadian high school diploma.',
        'For a new business, at least one permanent full-time position (1,560 hours a year) for a Canadian citizen or permanent resident who is not related to you.',
        'If you buy a business, the same owner must have run it continuously for the five years before your purchase.',
      ],
      callout: 'Outside HRM the bar drops by CAD 200,000 of net worth and CAD 50,000 of investment, and the location alone is worth 10 points. For most candidates that is the single biggest decision in the file.',
    },
    {
      heading: 'From EOI to permanent residence: the steps',
      body: ['Nova Scotia sets a deadline at nearly every step:'],
      bullets: [
        '1. Submit an EOI. It stays valid for one year.',
        '2. If invited, name a net worth verifier within 20 calendar days, and submit the application, Business Establishment Plan and fee within 90 calendar days (180 if you are buying a business).',
        '3. Interview, usually within 30 days of Nova Scotia contacting you, then the Business Performance Agreement, returned signed within 15 business days.',
        '4. After the Entrepreneur Approval Letter, apply to IRCC for a work permit within 60 calendar days.',
        '5. Arrive no later than 6 months after IRCC\'s port-of-entry letter, attend the arrival meeting within 60 days, and start operating within 6 months of arrival.',
        '6. After one full year of operation that meets the agreement, request nomination.',
        '7. Apply to IRCC for permanent residence no more than 12 months after the nomination letter.',
      ],
    },
    {
      heading: 'Nova Scotia entrepreneur draws in 2026',
      body: [
        'Nova Scotia publishes its Entrepreneur invitation history. In 2026: 9 April (18 invitations, lowest score 88), 19 May (9, lowest 100), 24 June (8, lowest 99) and 23 July (9, lowest 101). There were no Entrepreneur draws between October 2025 and April 2026, and none was listed after July when we checked.',
        'Scores near 100 mean the minimums alone will not get you invited. The points that move a profile are language (CLB 7 or higher earns 28 instead of 20), a location outside HRM (10), buying an existing business (10) and investing more than CAD 300,000 (15).',
        'Nova Scotia does not publish an allocation figure for the stream for 2026; its pages refer only to limited federal allocations.',
      ],
    },
    {
      heading: 'Government fees',
      body: [
        'There is no fee to submit an EOI. Since 1 September 2026 Nova Scotia charges a non-refundable CAD 2,000 application fee for the Entrepreneur stream. IRCC charges its own work permit and permanent residence fees.',
      ],
    },
    {
      heading: 'Nova Scotia graduate entrepreneurs',
      body: [
        'Graduates of a Nova Scotia university or the Nova Scotia Community College (at least two academic years of full-time, in-person study) who hold a valid post-graduation work permit and have run their own Nova Scotia business for at least a year, with at least 33.33% ownership, can apply as graduate entrepreneurs. The language minimum is CLB 7, there is no net worth or investment minimum, and the route goes straight to permanent residence without a work permit stage.',
      ],
    },
    {
      heading: 'Where we come in',
      body: [
        'We are not immigration lawyers or licensed consultants, and we do not file applications. We mentor the founder: where in Nova Scotia the business makes sense, the Business Establishment Plan and financial model, the points strategy, and preparation for the interview. For the legal filing, work with a licensed representative.',
      ],
    },
  ],

  faqs: [
    {
      q: 'What is the minimum investment for the Nova Scotia Entrepreneur stream?',
      a: 'CAD 150,000 inside Halifax Regional Municipality, or CAD 100,000 outside it, with a net worth of at least CAD 600,000 (CAD 400,000 outside HRM).',
    },
    {
      q: 'What was the latest Nova Scotia entrepreneur draw score?',
      a: 'The latest draw in Nova Scotia\'s published history was on 23 July 2026: 9 invitations, lowest invited score 101. Earlier 2026 draws closed at 88, 100 and 99.',
    },
    {
      q: 'How long must I run my business before Nova Scotia nominates me?',
      a: 'At least one full year of operation that meets your Business Performance Agreement.',
    },
    {
      q: 'Is the International Graduate Entrepreneur stream closed?',
      a: 'It was folded into the Entrepreneur guide when Nova Scotia consolidated its streams in February 2026. Nova Scotia graduates can still apply as graduate entrepreneurs, with CLB 7 and no investment minimum.',
    },
    {
      q: 'What does Nova Scotia charge to apply?',
      a: 'Nothing to submit an EOI. The application fee for the Entrepreneur stream is CAD 2,000, non-refundable, from 1 September 2026.',
    },
  ],

  closing: [
    { label: 'Compare the five entrepreneur provinces', href: '/pnp' },
    { label: 'Talk to us about your business case', href: '/contact' },
    { label: 'All destinations', href: '/country' },
  ],

  sources: [
    { label: 'Live in Nova Scotia — Entrepreneur stream', url: 'https://liveinnovascotia.com/entrepreneur' },
    { label: 'NSNP Entrepreneur guide, September 2026 (PDF)', url: 'https://liveinnovascotia.com/sites/default/files/2026-02/Guide-NSNP-ENT-English.pdf' },
    { label: 'NSNP Entrepreneur invitation history (PDF)', url: 'https://liveinnovascotia.com/sites/default/files/2024-08/Entrepreneur_ITA_Draw_History.pdf' },
    { label: 'NSNP application fees effective 1 September 2026', url: 'https://liveinnovascotia.com/resources/nsnp-update-application-fees-effective-september-1-2026' },
    { label: 'NSNP EOI validity period and transition measures', url: 'https://liveinnovascotia.com/resources/expression-interest-eoi-validity-period-and-transition-measures' },
  ],
};
