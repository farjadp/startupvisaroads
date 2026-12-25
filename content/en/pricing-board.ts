// ============================================================================
// content/en/pricing-board.ts
// The /en/pricing instalment board and refund slips: the English twin of the
// /fa/pricing board (lib/silk-road/instalments). The Persian board quotes the
// Denmark and Netherlands guides' «هزینه، اقساط و مدت قرارداد» and «تعهد
// بازگشت وجه» sections; the English guides for those two routes have no such
// section, so this file is their translation, word for word in meaning, in the
// wording the English Spain guide already publishes for the same structure
// ("Four phases, three instalments", "The refund undertaking, exactly").
// Approved by Farjad on 25 Dec 2026 ("Enter them"). No amount anywhere.
//
// Keep in step with the Persian guides: a change to either section there must
// be made here too (lib/silk-road/__tests__/pricing-board-en.test.ts checks
// the structure matches the Persian parse).
// ============================================================================
import type { InstalmentRoute, RouteKey } from '@/lib/silk-road/instalments';

export type BoardLabels = {
  boardEyebrow: string;
  both: string;
  viewGroup: string;
  viewing: (option: string) => string;
  noPayment: string;
  instalment: (n: string) => string;
  guideOf: (route: string) => string;
  fullText: (route: string) => string;
  sameStructure: (route: string) => string;
  sameStructureLead: string;
  deliverables: (route: string) => string;
  otherDestinations: string;
  askTeam: string;
};

export const pricingLabelsEn: BoardLabels = {
  boardEyebrow: 'How payment is staged',
  both: 'Both routes',
  viewGroup: 'Show route',
  viewing: (option) => `Showing: ${option}`,
  noPayment: 'No payment in this phase',
  instalment: (n) => `Instalment ${n}`,
  guideOf: (route) => `${route} route guide`,
  fullText: (route) => `Read the ${route} guide`,
  sameStructure: (route) => `The same structure in the ${route} guide`,
  sameStructureLead: 'The same four phases and three instalments in other route guides:',
  deliverables: (route) => `Phase 1 deliverables for ${route}`,
  otherDestinations: 'For other destinations, ask the team about payment terms.',
  askTeam: 'Contact VisaRoads',
};

const CAPTION = 'Four phases, three instalments, a twelve-month contract';
const RULE = 'Each instalment is tied to a real event in the file, not to the passing of time';
const TERM = 'The contract runs twelve months from signing and payment of the first instalment.';
const REFUND_HEADING = 'The refund undertaking: exactly where it applies and where it does not';

/** One route's English board column (same shape as the Persian parse). */
function route(r: {
  key: RouteKey;
  guidePath: string;
  phase1: string;
  phase2: string;
  phase3: string;
  approvalLabel: string;
  deliverables: string[];
  approval: string;
  body: string;
  bodies: string;
  country: string;
}): InstalmentRoute {
  return {
    key: r.key,
    group: 'eu-nordic',
    guidePath: r.guidePath,
    anchor: '',
    phases: [
      { name: 'Phase 1', text: r.phase1, instalment: 'First instalment on signing.' },
      { name: 'Phase 2', text: r.phase2, instalment: 'Second instalment when that approval is issued.' },
      { name: 'Phase 3', text: r.phase3 },
      { name: 'Phase 4', text: 'Residence is issued to you and your family.', instalment: 'Third instalment when residence is issued.' },
    ],
    approvalLabel: r.approvalLabel,
    term: TERM,
    deliverables: r.deliverables,
    caption: CAPTION,
    rule: RULE,
    refund: {
      heading: REFUND_HEADING,
      why: {
        heading: 'What we undertake',
        items: [
          `${r.approvalLabel} within twelve months`,
          "Otherwise 100% of what you paid, at the day's euro rate",
          `Including a refusal over a weak business plan or pitch deck`,
        ],
      },
      watch: {
        heading: 'Outside the undertaking',
        items: [
          `A residence refusal by ${r.bodies}`,
          'Personal or identity issues, a criminal record or no proof of means',
          'A delay of more than two months in fees or documents',
          'Withdrawal: remaining instalments due within seven working days',
        ],
      },
      undertaking: `What we undertake is ${r.approval}, and only that. If we do not obtain it within twelve months of the first instalment, 100% of what you paid is refunded at the day's euro rate. That includes a refusal by the ${r.body} caused by structural, technical or content weaknesses in the business plan or pitch deck: that is our work and our responsibility.`,
      bullets: [
        `No refund if ${r.bodies} refuses residence or a case officer raises an objection. That decision belongs to another body and is outside our undertaking.`,
        'No refund if a refusal is due to your own personal or identity issues: problems with civil documents and translations or your passport, forged documents, a criminal record, or being unable to provide proof of means.',
        `No refund if you do not pay government, embassy and biometrics fees on time or provide the personal documents ${r.country} requires and the delay passes two months; the contract is then terminated in VisaRoads' favour.`,
        'If you withdraw at any stage, the remaining instalments are due within seven working days.',
      ],
      callout: `One warning, in your own interest: do not confuse this refund undertaking with a residence guarantee. No one outside the ${r.body} and ${r.bodies.split(' or ')[0]} can guarantee their decision, and if anyone sells you guaranteed residence, walk away. What our contract holds is a refund in one defined case, not a positive decision.`,
      anchor: '',
    },
  };
}

/** Denmark and the Netherlands: the board's two columns, in the Persian board's order. */
export const EN_BOARD_ROUTES: InstalmentRoute[] = [
  route({
    key: 'denmark',
    guidePath: '/europe/denmark',
    phase1: 'Contract, idea review, market research, the business plan, team CVs, and the pitch deck and video.',
    phase2: 'Approval from the Start-up Denmark panel.',
    phase3: 'Support preparing the documents and filing the residence application with SIRI.',
    approvalLabel: 'Panel approval',
    deliverables: ['Idea review', 'Market research', 'Business plan', 'Team CVs', 'Pitch deck and video'],
    approval: 'approval from the Start-up Denmark panel',
    body: 'panel',
    bodies: 'SIRI or an embassy',
    country: 'Denmark',
  }),
  route({
    key: 'netherlands',
    guidePath: '/europe/netherlands',
    phase1: 'Contract, idea review, market research, the business plan and pitch deck, and a roadmap.',
    phase2: 'Presenting to a facilitator and obtaining its approval.',
    phase3: 'Support preparing the documents, filing with the IND and the embassy stage.',
    approvalLabel: 'Facilitator approval',
    deliverables: ['Idea review', 'Market research', 'Business plan and pitch deck', 'Roadmap'],
    approval: "a facilitator's approval",
    body: 'facilitator',
    bodies: 'the IND or an embassy',
    country: 'the Netherlands',
  }),
];

/** Route guides that publish the same structure in English, with their admin group (the active gate). */
export const EN_SAME_STRUCTURE: { name: string; href: string; group: string }[] = [
  { name: 'Spain', href: '/europe/spain', group: 'eu-spain-italy' },
  { name: 'Bulgaria', href: '/europe/bulgaria', group: 'eu-belgium-bulgaria' },
  { name: 'Estonia', href: '/europe/estonia', group: 'other-routes' },
];

/** Column names (the English navigation has no Denmark entry to read them from). */
export const EN_ROUTE_NAME: Record<string, string> = { denmark: 'Denmark', netherlands: 'Netherlands' };

/** The English columns' photos (the payment heading already shows denmark-2 and netherlands-2). */
export const EN_COLUMN_IMAGE: Record<string, { src: string; alt: string }> = {
  denmark: { src: '/fa/img/denmark.webp', alt: 'Nyhavn harbour in Copenhagen' },
  netherlands: { src: '/fa/img/netherlands.webp', alt: 'Canal houses in Amsterdam' },
};
