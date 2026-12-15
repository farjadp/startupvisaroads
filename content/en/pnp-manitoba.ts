// ============================================================================
// content/en/pnp-manitoba.ts
// /en/pnp/manitoba — MPNP Business Investor Stream, Entrepreneur Pathway.
// Every figure checked on immigratemanitoba.com on 2026-10-12 (see
// `sources`). No VisaRoads price appears here, by rule.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';

export const page: FaPage = {
  path: '/pnp/manitoba',
  title: 'Manitoba Business Investor Stream: Entrepreneur Pathway 2026',
  description:
    'MPNP Business Investor Stream, Entrepreneur Pathway: $500,000 net worth, $250,000 investment in Winnipeg or $150,000 outside, the paper-based EOI by email, no current draws, and the 20-month road to nomination.',
  keywords: [
    'manitoba business investor stream entrepreneur pathway',
    'mpnp entrepreneur requirements',
    'manitoba provincial nominee program business',
    'manitoba entrepreneur visa investment',
    'mpnp bis draw',
  ],
  updated: '2026-10-12',
  image: 'manitoba',
  imageAlt: 'The Winnipeg skyline and an old steel railway bridge over the Assiniboine River at sunset',
  entity: {
    name: 'Manitoba Provincial Nominee Program — Business Investor Stream, Entrepreneur Pathway',
    provider: 'Government of Manitoba',
    country: 'Canada',
  },
  facts: [
    { label: 'Minimum net worth', value: 'CAD 500,000', note: 'verified by KPMG or MNP' },
    { label: 'Minimum investment', value: 'CAD 250,000', note: 'CAD 150,000 outside the Winnipeg Metropolitan Region' },
    { label: 'Ownership', value: '33⅓%' },
    { label: 'Language', value: 'CLB 5' },
    { label: 'Business experience', value: '3 years in the past 5', note: 'full-time, as owner or senior manager' },
    { label: 'Draws', value: 'None at present', note: 'EOIs reviewed individually within 4 weeks' },
  ],
  hero: {
    eyebrow: 'Canada · Manitoba · MPNP Business Investor Stream',
    headline: 'Manitoba: no draws, no queue, a letter within four weeks',
    sub: 'Manitoba\'s Entrepreneur Pathway currently runs on a paper-based interim process: you email your Expression of Interest and an officer reviews it on its own merits. Outside Winnipeg the investment drops to CAD 150,000. What Manitoba wants to see is a business plan that holds up to two officers and an interview.',
    cta: { label: 'See whether Manitoba fits your profile', href: '/contact' },
  },

  sections: [
    {
      heading: 'What is the Manitoba Entrepreneur Pathway?',
      body: [
        'The Entrepreneur Pathway is one of two pathways in the Business Investor Stream (BIS) of the Manitoba Provincial Nominee Program (MPNP). You set up or buy a business in Manitoba, run it on a work permit, and after meeting your Business Performance Agreement Manitoba nominates you for permanent residence.',
        'At the moment Manitoba is not running BIS draws. Instead, EOIs are sent by email under a paper-based interim process, and Manitoba says every EOI it receives is reviewed within four weeks. The result is either a Letter of Advice to Apply or a feedback letter.',
      ],
    },
    {
      heading: 'Entrepreneur Pathway requirements',
      body: ['The minimums Manitoba publishes:'],
      bullets: [
        'Net worth of at least CAD 500,000, verified by a designated third party (KPMG or MNP) within 120 days of your Letter of Advice to Apply.',
        'An investment of at least CAD 250,000 in the Winnipeg Metropolitan Region, or CAD 150,000 outside it.',
        'At least 33⅓% ownership of the business.',
        'At least 3 years of full-time experience in the past 5 years as a business owner or senior manager.',
        'Language at CLB/NCLC 5 and at least a Canadian high school equivalency.',
        'At least one job for a Canadian citizen or permanent resident, not for the owners or their close relatives.',
        'No age limit, although ranking points go to candidates aged 25 to 49.',
      ],
      callout: 'The exploratory visit is only recommended, but it is worth up to 20 of the 150 EOI points, and it must take place within a year before you submit. For most candidates it is the cheapest points on the grid.',
    },
    {
      heading: 'From EOI to nomination: the steps',
      body: ['Manitoba\'s process, with the deadlines it publishes:'],
      bullets: [
        '1. Self-assess, research Manitoba and, ideally, visit.',
        '2. Email your EOI with the business concept, self-assessment and code of conduct forms.',
        '3. Receive a Letter of Advice to Apply, or feedback. After feedback you wait at least two months before resubmitting.',
        '4. Submit the full application within 120 days of the letter.',
        '5. At least two business immigration officers assess it, and Manitoba may interview you. Its target is six months or less after a complete application.',
        '6. Sign the Business Performance Agreement within 60 days, then receive a work permit support letter. You have up to 12 months to arrive.',
        '7. Report to the MPNP in person within 30 days of arrival. File the first progress report within 6 months.',
        '8. File the final progress report no later than 20 months after arrival, having operated the business for at least 6 months immediately before it.',
        '9. After nomination, apply to IRCC for permanent residence within 180 days.',
      ],
    },
    {
      heading: 'Manitoba draws and allocation',
      body: [
        'Manitoba still publishes regular draws, but they are skilled-worker draws: the Business Investor Stream page says EOI draws for the stream are not currently being conducted. A "Manitoba business draw score" you find online did not come from immigratemanitoba.com.',
        'Manitoba had not published its 2026 nomination allocation on its news pages when we checked. Its 2025 allocation ended at 6,239 nominations.',
      ],
    },
    {
      heading: 'Government fees',
      body: [
        'Manitoba charges a CAD 2,500 processing fee for the Entrepreneur Pathway application. There is no deposit for this pathway: the commitment is the Business Performance Agreement. IRCC charges its own fees for the work permit and permanent residence. The investment itself is capital in your own business, not a fee.',
      ],
    },
    {
      heading: 'Farm Investor Pathway',
      body: [
        'Manitoba\'s second business pathway is for farmers: at least 3 years of farm ownership and operation, a CAD 500,000 net worth, an investment of at least CAD 300,000, a mandatory research visit, and a CAD 75,000 deposit. You must live on the farm. Unlike the Entrepreneur Pathway, it leads straight to a nomination certificate with no work-permit stage.',
      ],
    },
    {
      heading: 'Where we come in',
      body: [
        'We are not immigration lawyers or licensed consultants, and we do not file applications. We mentor the founder: choosing a business Manitoba\'s economy needs, the business concept and full business plan the officers assess, the financial model behind your investment figure, and interview preparation. For the legal filing, work with a licensed representative.',
      ],
    },
  ],

  faqs: [
    {
      q: 'How much do I need to invest in the Manitoba Entrepreneur Pathway?',
      a: 'At least CAD 250,000 if the business is in the Winnipeg Metropolitan Region, or CAD 150,000 outside it, with a net worth of at least CAD 500,000.',
    },
    {
      q: 'Is Manitoba holding Business Investor Stream draws in 2026?',
      a: 'No. Manitoba says EOI draws for the Business Investor Stream are not currently being conducted. EOIs are emailed under a paper-based interim process and reviewed within four weeks.',
    },
    {
      q: 'What language level does Manitoba require for entrepreneurs?',
      a: 'CLB/NCLC 5 in English or French.',
    },
    {
      q: 'Is there a deposit for the Manitoba Entrepreneur Pathway?',
      a: 'No. The Entrepreneur Pathway uses a Business Performance Agreement instead. Only the Farm Investor Pathway asks for a CAD 75,000 deposit.',
    },
    {
      q: 'How long until Manitoba nominates me?',
      a: 'Manitoba targets six months or less to assess a complete application. After arrival you file the final progress report no later than 20 months in, with at least 6 months of operation immediately before it, and nomination follows the Director\'s review.',
    },
  ],

  closing: [
    { label: 'Compare the five entrepreneur provinces', href: '/pnp' },
    { label: 'Talk to us about your business case', href: '/contact' },
    { label: 'All destinations', href: '/country' },
  ],

  sources: [
    { label: 'Immigrate Manitoba — Entrepreneur Pathway: eligibility', url: 'https://immigratemanitoba.com/mpnp/bis/ep/eligibility/' },
    { label: 'Immigrate Manitoba — Entrepreneur Pathway: how to apply', url: 'https://immigratemanitoba.com/mpnp/bis/ep/apply/' },
    { label: 'Immigrate Manitoba — EOI draws', url: 'https://immigratemanitoba.com/draws/' },
    { label: 'Immigrate Manitoba — BIS Entrepreneur Pathway guidelines (PDF)', url: 'https://immigratemanitoba.com/wp-content/uploads/2024/07/BIS-Entrepreneur-Stream-Guidelines-final-July-2024.pdf' },
    { label: 'Immigrate Manitoba — Farm Investor Pathway: eligibility', url: 'https://immigratemanitoba.com/mpnp/bis/fip/eligibility/' },
    { label: 'Immigrate Manitoba — News', url: 'https://immigratemanitoba.com/news/' },
  ],
};
