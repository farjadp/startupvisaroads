// ============================================================================
// content/en/pnp-alberta-fges.ts
// Alberta's Foreign Graduate Entrepreneur Stream (FGES), part of AAIP.
// English twin of content/fa/pnp-alberta-fges.ts: same figures, same pass.
//
// Every figure was read on 2026-12-02 on alberta.ca, justice.gc.ca and
// canada.ca (lib/fges/sources.ts). The points grid and settlement table live
// in lib/fges and feed both the widgets and the tables below.
//
// NOT published by any official source, so NOT stated here as fact: how many
// of the entrepreneur nominations go to this stream, the 2027 allocation,
// how many EOIs are in its pool, any draw, cut-off or lowest invited score,
// a processing time, and what a Qualified Service Provider report costs.
// Two agencies publish their own prices. They are private prices, not
// government fees, so the agencies table says where each one comes from.
// Alberta's August 2022 checklist PDF still says the degree must be under two
// years old; the current page and Alberta's self-assessment say ten.
// No country of departure is described. No VisaRoads price appears here.
// ============================================================================
import type { FaFaq, FaPage } from '@/lib/fa/content';
import { withLeadSource } from '@/lib/lead-source';
import { FGES_SOURCES, fundsRows } from '@/lib/fges/sources';

const plain = (x: number) => x.toLocaleString('en-US');

const COMMON_FAQS: FaFaq[] = [
  {
    q: 'What is the Alberta Foreign Graduate Entrepreneur Stream?',
    a: 'A provincial nominee stream for people with a degree from outside Canada who want to start and run a business in Alberta. You enter a points pool, and if Alberta invites and approves you, you run the business on a two-year work permit for at least 12 months. Alberta can then nominate you for permanent residence, which IRCC decides. It used to be called the Foreign Graduate Start-up Visa Stream.',
  },
  {
    q: 'Is the stream open in 2026?',
    a: 'Yes. On 21 December 2026 Alberta’s eligibility page said it is accepting Expressions of Interest under this stream. Alberta can close intake at any time, and no 2026 places are left: all 41 nominations for its entrepreneur streams had been issued by 16 December 2026.',
  },
  {
    q: 'What score do I need to be invited?',
    a: 'Nobody outside Alberta’s program knows. The grid has a maximum of 200 points and Alberta says it invites the highest-ranking candidates, but it publishes no cut-off, no draw results and no lowest invited score for this stream. A number quoted elsewhere as the required score did not come from alberta.ca.',
  },
  {
    q: 'Is the maximum 175 or 200 points?',
    a: '200 for the Foreign Graduate Entrepreneur Stream. 175 is the maximum of a different stream, the Rural Entrepreneur Stream, and the two are often mixed up.',
  },
  {
    q: 'How much money do I need?',
    a: 'At least CAD 100,000 to invest in the Calgary or Edmonton area or CAD 50,000 elsewhere in Alberta, plus six months of settlement funds. For one person in a city of 500,000 or more that is CAD 12,960; for a family of four, CAD 24,083. Government fees come on top: CAD 3,700 to Alberta, then IRCC’s work permit and permanent residence fees. Alberta publishes no minimum net worth for this stream.',
  },
  {
    q: 'Does my degree have to be recent?',
    a: 'It has to be completed within the 10 years before you submit your Expression of Interest, from an institution outside Canada, with an Educational Credential Assessment showing it equals a Canadian degree. If your first degree is older, a newer one from outside Canada can meet the rule once it is completed. A degree finished in the last five years earns 10 extra points.',
  },
  {
    q: 'Can I have business partners?',
    a: 'Yes, if they are Canadian citizens or permanent residents. You must keep at least 34% in the Calgary or Edmonton area, or 51% elsewhere, and you must be the one managing the business day to day.',
  },
];

const DEEP_FAQS: FaFaq[] = [
  {
    q: 'Can I apply without a designated agency?',
    a: 'No. The letter of recommendation is a pass-or-fail requirement that goes in with the Expression of Interest, and the Business Plan Evaluation Report, also from a designated agency, goes in with the Business Application if you are invited.',
  },
  {
    q: 'Does a letter from an agency guarantee an invitation?',
    a: 'No. It is one of the minimums. Alberta ranks candidates itself, assesses the business itself and can decline a file an agency supported.',
  },
  {
    q: 'Can I run the business remotely or from home?',
    a: 'No. You must live in Alberta, manage the business day to day from there, and keep a physical place of business in the province at all times. Home-based businesses are on the ineligible list.',
  },
  {
    q: 'Does my sector matter?',
    a: 'Yes, it is pass or fail. The business plan or pitch deck must show a connection to technology, aerospace, financial services, energy, agriculture, tourism, life sciences or pharmaceuticals.',
  },
  {
    q: 'Do I have to create jobs?',
    a: 'Not to qualify. Jobs are optional points: 5 for one, 10 for two, 15 for three or more, for citizens or permanent residents who are not your relatives, lasting at least six months each. Once they are in your plan, they can be written into your performance agreement.',
  },
  {
    q: 'Which English or French tests are accepted?',
    a: 'CELPIP General, IELTS General Training, the Pearson Test of English, TEF Canada and TCF Canada. All four skills must be at CLB or NCLC 5, and results must be less than two years old when you submit the Expression of Interest.',
  },
  {
    q: 'Is the work permit guaranteed once Alberta supports me?',
    a: 'No. Alberta issues a letter of support under paragraph 205(a) of the federal regulations, and IRCC decides the work permit. The same is true at the end: Alberta nominates, and only IRCC grants permanent residence.',
  },
  {
    q: 'Can my family come with me?',
    a: 'Family members are included in the federal permanent residence application. Before that, IRCC lists provincial nominee programs among the routes whose applicants’ family members may get an open work permit, under conditions tied to the main applicant’s permit. We found no official text confirming it for this stream before nomination, so check IRCC’s tool or ask a licensed representative.',
  },
  {
    q: 'What happens if I miss what I promised in the agreement?',
    a: 'Alberta says it will not change the terms after you sign, except to extend the length of the agreement on request (CAD 150). The final report is checked against those terms before Alberta nominates anyone. That is why points for jobs and extra investment should only be claimed if you can deliver them.',
  },
  {
    q: 'Can I appeal a refusal?',
    a: 'You can ask Alberta to reconsider within 30 days of the decision, for a CAD 250 fee.',
  },
  {
    q: 'How long does the whole route take?',
    a: 'Alberta publishes no processing time for this stream, so any total is an estimate. What is fixed is the length of some parts: up to 12 months in the pool, 90 days to prepare the Business Application, at least 12 months running the business, and a nomination valid for six months.',
  },
];

export const page: FaPage = {
  path: '/pnp/alberta/foreign-graduate-entrepreneur',
  title: 'Alberta Foreign Graduate Entrepreneur Stream 2026: Points & Steps',
  description:
    'Alberta’s stream for founders with a foreign degree, checked on alberta.ca: the 200-point grid with a calculator, $50,000 or $100,000 investment, agencies, fees and deadlines.',
  keywords: [
    'alberta foreign graduate entrepreneur stream',
    'foreign graduate entrepreneur stream points',
    'aaip foreign graduate start-up visa stream',
    'alberta startup visa',
    'aaip designated agency',
    'alberta entrepreneur stream 200 points',
  ],
  updated: '2026-12-02',

  image: 'alberta-fges',
  imageAlt: 'Downtown Calgary under a pale blue sky, the red-topped Calgary Tower on the left among glass and stone office towers',
  gallery: [
    { src: 'alberta-fges-2', alt: 'Downtown Edmonton on a clear winter day above the frozen, snow-covered North Saskatchewan River, seen from a bridge', caption: 'Edmonton. Inside the Calgary and Edmonton metropolitan areas the minimum investment is CAD 100,000.' },
    { src: 'alberta-fges-3', alt: 'Snow-capped Rocky Mountain peaks above low cloud and a line of dark spruce near Canmore, Alberta', caption: 'Canmore, in the Rockies. Outside the two metropolitan areas the minimum is CAD 50,000.' },
  ],
  entity: {
    name: 'Alberta Advantage Immigration Program: Foreign Graduate Entrepreneur Stream',
    provider: 'Government of Alberta',
    country: 'Canada',
  },
  facts: [
    { label: 'Status', value: 'Accepting EOIs', note: 'Alberta’s page, 21 December 2026' },
    { label: 'Degree', value: 'From outside Canada, in the last 10 years', note: 'with an Educational Credential Assessment' },
    { label: 'Language', value: 'CLB 5', note: 'in all four skills' },
    { label: 'Experience', value: '6 months full-time', note: 'owning or managing a business, or equivalent' },
    { label: 'Investment', value: 'CAD 100,000 or 50,000', note: 'Calgary and Edmonton areas, or elsewhere' },
    { label: 'Ownership', value: '34% or 51%', note: 'same split' },
    { label: 'Points grid', value: '200 maximum', note: 'no published cut-off' },
    { label: 'Alberta fees', value: 'CAD 200 + 3,500', note: 'EOI, then Business Application' },
    { label: 'Nominations for 2026', value: '41 nominations, all issued', note: 'all entrepreneur streams together; 16 December 2026' },
  ],
  hero: {
    eyebrow: 'Canada · Alberta · AAIP · FGES',
    headline: 'Alberta’s Foreign Graduate Entrepreneur Stream',
    sub: 'If you have a degree from outside Canada, finished in the last 10 years, Alberta may let you start a business there and nominate you for permanent residence after you have run it for at least a year. You need CLB 5, six months of business experience, CAD 100,000 to invest in the Calgary or Edmonton area (CAD 50,000 elsewhere) and a letter from one of three designated agencies. Then you compete on points for very few places, and those for 2026 are all issued. Score yourself on the official grid below.',
    cta: { label: 'Score yourself on the grid', href: '#points' },
  },
  status: {
    tone: 'changed',
    title: 'Taking EOIs, but the 2026 places are gone',
    body: 'Alberta was accepting Expressions of Interest on 21 December 2026. Its entrepreneur streams shared 41 nominations for 2026. By 16 December all 41 were issued, none were left and 210 business applications were in process. No 2027 number is published yet. Alberta may stop intake at any time.',
    cta: { label: 'Alberta’s current figures', href: 'https://www.alberta.ca/aaip-processing-information' },
  },

  sections: [
    {
      heading: 'What is the Foreign Graduate Entrepreneur Stream?',
      lead: {
        type: 'steps',
        caption: 'The route in four moves',
        steps: [
          { label: 'Enter the pool', who: 'with an agency’s letter', chip: 'EOI, 200 points maximum' },
          { label: 'Get invited', who: 'the highest-ranking candidates', chip: '90 days to apply' },
          { label: 'Run the business', who: 'on a two-year work permit', chip: '12 months or more' },
          { label: 'Be nominated', who: 'then IRCC decides', chip: 'permanent residence' },
        ],
      },
      body: [
        'It is the Alberta Advantage Immigration Program (AAIP) stream for graduates of universities outside Canada who want to start a business in Alberta. You do not need to have studied or lived in Canada. You first run the business on a work permit, and the nomination for permanent residence comes after that (Alberta, eligibility and how-to-apply pages).',
        'It is one of several AAIP entrepreneur streams. The Rural Entrepreneur Stream is for experienced owners and managers with more capital and a supporting community. The Graduate Entrepreneur Stream is for people who studied in Alberta. Our Alberta overview compares them.',
        'Alberta renamed the stream: older pages, and even some of Alberta’s own forms, still call it the Foreign Graduate Start-up Visa Stream. It is a provincial stream and not part of the federal Start-up Visa, which is paused.',
      ],
      choice: {
        question: 'Not sure this is the right Alberta stream?',
        options: [
          { title: 'You have owned or managed a business for years', body: 'Compare with the Rural Entrepreneur Stream, which takes owner-managers with a net worth of CAD 300,000.', cta: { label: 'All Alberta entrepreneur streams', href: '/pnp/alberta' } },
          { title: 'You want to compare provinces', body: 'Each province sets its own net worth, investment and language floors.', cta: { label: 'Entrepreneur programs by province', href: '/pnp' } },
        ],
      },
    },
    {
      heading: 'How many places are there?',
      widget: 'pool',
      body: [
        'Very few. All of Alberta’s entrepreneur streams shared 41 nominations in 2026. By 16 December 2026 all 41 had been issued, none were left, and 210 business applications were in process (Alberta, processing information). In November the same table had shown an allocation of 60.',
        'Those figures cover every entrepreneur stream together. Alberta does not publish a share for this one. It also does not publish how many Expressions of Interest are waiting in the entrepreneur pool, so nobody can give you honest odds.',
        'Alberta publishes draw dates and lowest scores for its worker streams only. For entrepreneurs it says business applications are evaluated upon receipt. If you see a "Foreign Graduate Entrepreneur draw" with a score, ask for the alberta.ca page.',
        'Alberta does not say what stage those 210 files have reached or which year they will be nominated in, so 210 against 41 is not a success rate. No allocation for 2027 had been published when we checked.',
      ],
      callout: 'Meeting the minimums gets you into the pool. It does not reserve a place, and Alberta says it is not obliged to assess every file it receives.',
    },
    {
      heading: 'Do you meet the minimum requirements?',
      widget: 'check',
      body: [
        'Ten things are mandatory, and missing one ends the file whatever your points: the degree, the language level, the experience, the sector, the ownership share, the investment, living and working in Alberta, the business plan with its pitch deck, the settlement funds, and the agency’s letter.',
        'Two dates catch people. The 10 years for the degree and the two years for the language test are both counted on the day you submit the Expression of Interest.',
      ],
      table: {
        caption: 'Mandatory minimums (Alberta, eligibility page, checked 2 December 2026)',
        head: ['Requirement', 'Minimum', 'Detail'],
        rows: [
          ['Degree', 'A completed degree from outside Canada', 'Within 10 years of the EOI, equal to a Canadian degree on an Educational Credential Assessment'],
          ['Language', 'CLB or NCLC 5 in each skill', 'CELPIP General, IELTS General Training, PTE, TEF Canada or TCF Canada; under 2 years old'],
          ['Experience', '6 months full-time', 'Owning or actively managing a business, or equivalent work with an incubator or accelerator'],
          ['Ownership', '34% urban, 51% regional', 'Partners must be Canadian citizens or permanent residents'],
          ['Investment', 'CAD 100,000 urban, 50,000 regional', 'Own or spouse’s equity, or a recognised Canadian financial institution, venture capital or angel firm'],
          ['Sector', 'One of eight', 'Technology, aerospace, financial services, energy, agriculture, tourism, life sciences, pharmaceuticals'],
          ['Pitch deck', '10-minute presentation', 'Slides only, aimed at what an investor would want to see'],
          ['Letter of recommendation', 'From a designated agency', 'Submitted with the EOI'],
          ['Settlement funds', 'Six months', 'By family size and community size; see the table below'],
        ],
      },
      bullets: [
        'You cannot apply if you hold an active AAIP nomination, are barred from re-applying, are under a removal order, are a refugee claimant or in an IRCC appeal, or are in Canada without valid status.',
        'Alberta also assesses "economic establishment": whether you are likely to set up, actively manage and sustain a viable business. It can decline a file on that ground alone.',
      ],
    },
    {
      heading: 'How do the 200 points work?',
      widget: 'points',
      body: [
        'Alberta scores seven things, to a maximum of 200: language 30, education 35, business experience 35, the business plan 40, initial investment 25, further investment 20 and jobs 15. A file that just meets every minimum adds up to 65.',
        '60 of the 200 points rest on money you say you will invest and people you say you will hire. Alberta builds the Business Performance Agreement from your plan, so those points can turn into legal obligations on investment, jobs, sector and location.',
        'The dollar bands depend on where the business is, and you are scored on the urban or the regional bands, never both. A regional business reaches the full 25 points for initial investment above CAD 150,000; in the Calgary and Edmonton areas that takes more than CAD 200,000.',
        'Alberta verifies the points after it receives the Business Application. Claim only what you can document.',
      ],
      table: {
        caption: 'The official grid (Alberta, eligibility page, Table 3, checked 2 December 2026)',
        head: ['Section', 'Points', 'Maximum'],
        rows: [
          ['Language (CLB/NCLC, all four skills)', 'CLB 5: 10 · CLB 6: 15 · CLB 7: 20 · CLB 8 or higher: 30', '30'],
          ['Education', 'Bachelor’s 5 · Master’s 10 · Doctorate 15; plus 10 if completed in the last 5 years, 5 for science, technology, engineering or maths, 5 for business', '35'],
          ['Business experience', '6 months: 5 · over 6 months to under 1 year: 10 · 1 to 2 years: 15 · over 2 years: 20; plus 15 for business ownership', '35'],
          ['Business plan with projected financials', '40', '40'],
          ['Initial investment, urban', '$100,000: 5 · $100,001–150,000: 11 · $150,001–200,000: 18 · over $200,000: 25', '25'],
          ['Initial investment, regional', '$50,000: 5 · $50,001–100,000: 11 · $100,001–150,000: 18 · over $150,000: 25', '25'],
          ['Further investment, urban (optional)', '$100,000–150,000: 5 · $150,001–200,000: 10 · $200,001–250,000: 15 · over $250,000: 20', '20'],
          ['Further investment, regional (optional)', '$50,000–100,000: 5 · $100,001–150,000: 10 · $150,001–200,000: 15 · over $200,000: 20', '20'],
          ['Jobs for citizens or permanent residents (optional)', '1 job: 5 · 2 jobs: 10 · 3 or more: 15', '15'],
        ],
      },
      callout: 'A promise that earns points today can be checked against you before nomination. Do not buy points with a hiring plan you cannot pay for.',
    },
    {
      heading: 'Calgary and Edmonton, or a smaller community?',
      widget: 'places',
      body: [
        'Outside the Calgary and Edmonton census metropolitan areas the minimum investment is half, CAD 50,000 instead of CAD 100,000, but you must own 51% instead of 34%. Settlement funds are also lower in smaller places.',
        'The same CAD 100,000 is worth more points outside the two big areas: 5 in the urban bands, 11 in the regional ones. That is a reason to look at a smaller community, and not a reason to put a business where it has no customers. Alberta also judges whether the business can operate and last where you put it, and the location goes into your agreement.',
        'For a solo founder the 51% rule changes nothing. For a team it decides who the applicant can be, because the other owners have to be Canadian citizens or permanent residents.',
      ],
    },
    {
      heading: 'What do the designated agencies do?',
      lead: {
        type: 'checks',
        icon: 'number',
        columns: 2,
        items: [
          { label: 'Letter of recommendation', note: 'Goes in with your Expression of Interest. Without it you cannot enter the pool.' },
          { label: 'Business Plan Evaluation Report', note: 'Goes in with the Business Application, only if Alberta invites you.' },
        ],
      },
      body: [
        'Alberta has designated three agencies: Empowered Startups, Platform Calgary and Elite Global Group. One of them must recommend you before you can submit an Expression of Interest, and a designated agency must evaluate your business plan if you are invited.',
        'Each agency chooses whom it works with and sets its own criteria and price. Those are private charges and come on top of the government fees. Two of the three publish a price, shown in the table. Platform Calgary takes only companies that already have a product on the market, with revenue or customers. Read the agency’s page before you spend money on anything else, and ask what is refunded if Alberta does not invite you.',
        'Alberta may also ask, by email, for a report from a Qualified Service Provider. Its page names Grant Thornton, KPMG and MNP.',
        'We are independent of all three agencies. We do not represent them, and we cannot get you a letter.',
      ],
      table: {
        caption: 'Agencies on Alberta’s page, with the prices on their own websites, 2 December 2026',
        head: ['Agency', 'Office', 'Phone', 'Price on its website'],
        rows: [
          ['Elite Global Group Ltd.', 'Edmonton', '780-680-0065', 'CAD 18,070 in three parts: 7,490 at signing, 4,990 with the letter, 5,590 for the evaluation report. Optional support after arrival: 11,990'],
          ['Empowered Startups', 'Vancouver', '604-229-1052', 'None published'],
          ['Platform Calgary', 'Calgary', '403-284-6400', 'From CAD 33,000 plus GST in three parts: 5,000, 15,000 and 13,000. Non-refundable; no further parts are due if you do not progress'],
        ],
      },
    },
    {
      heading: 'What do they look for in your plan?',
      lead: {
        type: 'checks',
        icon: 'number',
        columns: 2,
        label: 'What a designated agency reviews',
        items: [
          { label: 'Is there a need?', note: 'proof that people in this market want it' },
          { label: 'Can you get in soon?', note: 'market entry in the short to medium term' },
          { label: 'Who buys first, and how?', note: 'customer acquisition' },
          { label: 'How does it grow?', note: 'business development' },
          { label: 'Who helps you?', note: 'key partnerships' },
          { label: 'Does the money last?', note: 'funds to build and run the start-up' },
        ],
      },
      body: [
        'A designated agency reviews six things: market need, market entry in the short to medium term, customer acquisition, business development, key partnerships and the financial plan (Alberta, eligibility page).',
        'Alberta then makes its own assessment. Among other things it may look at whether your experience and knowledge fit this business, whether the business can last in Alberta’s market, whether the hiring plan fits the numbers, and whether you know which licences and rules apply.',
      ],
      terms: [
        { term: 'A long plan with no first customer', text: 'Alberta suggests ten pages. Use them to name who you will sell to first, at what price, and how you will reach them.' },
        { term: 'A founder who does not match the idea', text: 'Show the line from your degree and work to this business. If there is a gap, say who on the team fills it.' },
        { term: 'A market that could be anywhere', text: 'Global market-size figures say nothing about Calgary or Red Deer. Use Alberta competitors, Alberta prices and conversations with Alberta buyers.' },
        { term: 'Targets that depend on other people', text: 'Alberta writes the Business Performance Agreement from your plan and, once it is signed, considers no change except more time. Promise what you can do yourself, such as investing and hiring, before what needs a partner or an investor to say yes.' },
      ],
      callout: 'The six review points are Alberta’s. The four weak spots are our reading of them, not an official list.',
    },
    {
      heading: 'What are the steps from EOI to permanent residence?',
      widget: 'journey',
      body: [
        'Eleven stops, with four different parties deciding along the way: you, a designated agency, Alberta and IRCC. Alberta nominates only after you have run the business for at least 12 months.',
      ],
      bullets: [
        '1. Prepare the business plan, pitch deck and net worth worksheet, and get a designated agency’s letter of recommendation.',
        '2. Create the Expression of Interest in the AAIP portal (a draft must be finished within 120 days), submit it and pay CAD 200 within 24 hours. It stays in the pool for 12 months.',
        '3. If your rank is high enough, Alberta invites you to submit a Business Application.',
        '4. Within 90 days, submit it with the agency’s Business Plan Evaluation Report, and pay CAD 3,500 within 24 hours. Alberta may interview you.',
        '5. If approved, sign the Business Performance Agreement within 14 days.',
        '6. With Alberta’s letter of support, apply to IRCC for a two-year work permit within 3 months. The employer compliance steps apply to you too, because the business is your employer; a labour market assessment is not needed.',
        '7. Arrive in Alberta within 12 months of the approval letter, and send the arrival report within 30 days of the date the permit is issued.',
        '8. Make the initial investment within 12 months of launch, run the business, and file a progress report every 6 months.',
        '9. After at least 12 months of operation, submit the Final Report for Nomination.',
        '10. If the terms of the agreement are met, Alberta nominates you. The nomination is valid for 6 months.',
        '11. Apply to IRCC for permanent residence inside those 6 months. IRCC decides.',
      ],
      callout: 'The AAIP portal account is yours alone. You can appoint a representative with Alberta’s form, but Alberta gives representatives no access to the portal.',
    },
    {
      heading: 'What are the deadlines?',
      widget: 'deadlines',
      body: [
        'Once you are invited the pace is set by Alberta: 90 days for the full Business Application, 24 hours to pay for it and 14 days to sign the agreement. The 90 days are short if the plan and the financial model do not exist yet.',
        'Two more limits sit outside the dials. You have to arrive in Alberta within 12 months of the approval letter, and you have to operate the business for at least 12 months before the final report. After a refusal you have 30 days to ask for a reconsideration (Alberta, how-to-apply page).',
      ],
      table: {
        caption: 'Every clock, from what and to what',
        head: ['Deadline', 'Starts', 'What is due'],
        rows: [
          ['24 hours', 'EOI submitted', 'CAD 200'],
          ['12 months', 'EOI in the pool', 'The EOI expires if you are not invited'],
          ['90 days', 'Invitation', 'Business Application with the evaluation report'],
          ['24 hours', 'Business Application submitted', 'CAD 3,500'],
          ['14 days', 'Business Performance Agreement sent', 'Signed agreement'],
          ['3 months', 'Letter of support', 'Work permit application to IRCC'],
          ['12 months', 'Approval letter', 'Arrival in Alberta'],
          ['30 days', 'Work permit issue date', 'Arrival report'],
          ['Every 6 months', 'During operation', 'Progress report'],
          ['6 months', 'Nomination', 'Permanent residence application to IRCC'],
        ],
      },
    },
    {
      heading: 'How much money do you need to settle?',
      widget: 'funds',
      body: [
        'Enough to live on for six months, by family size and community size: CAD 12,960 for one person in a city of 500,000 or more, CAD 24,083 for a family of four. This is separate from the money you invest in the business.',
        'The amounts follow Statistics Canada’s low income cut-offs. Alberta’s table has two columns that meet at 30,000 people and two whose figures differ by a dollar; we print it as Alberta does. If your town has about 30,000 people, plan for the higher column.',
      ],
      table: {
        caption: 'Settlement funds in CAD, by family size (rows) and population (columns). Alberta, eligibility page, checked 2 December 2026',
        head: ['Family size', 'Under 1,000', '1,000–30,000', '30,000–99,999', '100,000–499,999', '500,000+'],
        rows: fundsRows(plain),
      },
    },
    {
      heading: 'What are the government fees?',
      lead: {
        type: 'tiles',
        tiles: [
          { value: 'CAD 200', label: 'Expression of Interest', sub: 'each one, non-refundable' },
          { value: 'CAD 3,500', label: 'Business Application', sub: 'only if invited, non-refundable' },
          { value: 'CAD 155', label: 'Work permit', sub: 'paid to IRCC' },
          { value: 'CAD 1,590', label: 'Permanent residence', sub: 'per adult, paid to IRCC' },
        ],
      },
      body: [
        'CAD 3,700 to Alberta: 200 for the Expression of Interest and 3,500 for the Business Application. IRCC then charges CAD 155 for the work permit and CAD 1,590 per adult for permanent residence (990 processing and 600 right of permanent residence fee).',
        'Budget separately for the agency, the Educational Credential Assessment, the language test, biometrics, the medical exam, translations, and a licensed representative if you use one. Alberta does not set those prices. The employer compliance fee for the work permit is also paid to IRCC.',
      ],
      table: {
        caption: 'Alberta’s smaller fees (fee schedule effective 7 April 2026)',
        head: ['Request', 'Fee'],
        rows: [
          ['Extending the term of the performance agreement', 'CAD 150'],
          ['A further letter of support for a work permit (the first is free)', 'CAD 150'],
          ['Extending a nomination', 'CAD 150'],
          ['Reconsideration of a decision', 'CAD 250'],
        ],
      },
    },
    {
      heading: 'What has to be in the business plan?',
      lead: {
        type: 'checks',
        icon: 'alert',
        columns: 2,
        label: 'Spending that does not count, or counts only in part',
        items: [
          { label: 'Working capital: not counted', note: 'except some start-up stock for up to 3 months' },
          { label: 'Wages to you, family or co-owners: not counted' },
          { label: 'A vehicle: up to CAD 30,000', note: 'and only at Alberta’s discretion' },
          { label: 'Real estate: up to CAD 75,000', note: 'and only at Alberta’s discretion' },
        ],
      },
      body: [
        'Alberta suggests no more than 10 pages plus appendices, with three years of financial projections, the first year month by month. The plan carries 40 of the 200 points and becomes the basis of your performance agreement.',
        'Not every dollar you spend counts as investment. Alberta’s guidelines accept assets in Alberta and start-up costs such as legal fees, permits and licences. They exclude working capital and pay to yourself, your relatives or co-owners, and cap goodwill at 30% of the proposed investment (AAIP business plan guidelines, November 2024).',
        'You may have help with the plan, and you have to say who helped. You also have to know it: Alberta may interview you, in Edmonton or by video, and the plan has to sound like yours.',
      ],
    },
    {
      heading: 'Which businesses are excluded?',
      lead: {
        type: 'checks',
        icon: 'alert',
        columns: 2,
        items: [
          { label: 'Home-based businesses', note: 'including bed-and-breakfasts and lodging houses' },
          { label: 'Project-based or seasonal work' },
          { label: 'Passive investment', note: 'including insurance and business brokerage' },
          { label: 'Payday loans, cheque cashing, used goods' },
          { label: 'Buying a business through a succession plan' },
          { label: 'Sexual products or services' },
        ],
      },
      body: [
        'Home-based, seasonal, project-based and passive businesses are out, and so is anything outside the eight sectors. So are payday lending, cheque cashing, used-goods trading, insurance or business brokerage, businesses in a succession plan, and anything Alberta considers would bring it into disrepute.',
        'Federal law sets its own floor. Under section 87 of the Immigration and Refugee Protection Regulations, a nomination cannot rest on a passive investment or an immigration-linked investment scheme. You need real equity, active management from inside the province, and no right to have your money redeemed.',
      ],
    },
    {
      heading: 'What if you already run a business in Alberta?',
      lead: {
        type: 'tiles',
        tiles: [
          { value: '1 year', label: 'Already operated in Alberta', sub: 'immediately before the EOI' },
          { value: '200', label: 'Same points grid', sub: 'and the same minimums' },
          { value: '0', label: 'Extra months to operate', sub: 'before nomination' },
        ],
      },
      body: [
        'A foreign graduate who has owned and operated a business in Alberta for at least one year immediately before the Expression of Interest can be nominated after the Business Application is approved. No performance agreement and no further 12 months of operation are needed.',
        'The grid and the minimums are the same, including the degree, the agency’s letter and the sector. You have to keep the business running while IRCC processes the permanent residence application.',
      ],
    },
    {
      heading: 'How does it compare with the federal Start-up Visa?',
      lead: {
        type: 'tiles',
        tiles: [
          { value: 'Open', label: 'Alberta FGES', sub: 'accepting EOIs, 2 December 2026' },
          { value: 'Paused', label: 'Federal Start-up Visa', sub: 'since 30 June 2026' },
        ],
      },
      body: [
        'The federal Start-up Visa is not an alternative today. IRCC paused it on 30 June 2026 and takes no new applications. Alberta’s stream is open, but it commits you to one province and leads to permanent residence only after you have run the business.',
        'IRCC has announced a replacement pilot but has published no criteria for it. We track that on a separate page. Do not prepare a file for a program whose rules do not exist yet.',
      ],
      table: {
        head: ['', 'Alberta FGES', 'Federal Start-up Visa'],
        rows: [
          ['Status', 'Accepting EOIs (2 December 2026)', 'Paused; accepted files still processed'],
          ['Who backs you', 'A designated agency recommends; Alberta decides', 'A designated organization committed to the startup'],
          ['Selection', 'Points pool, highest-ranking invited', 'No points pool'],
          ['Language', 'CLB 5', 'CLB 5'],
          ['Degree', 'Required, from outside Canada', 'Not required'],
          ['Minimum investment of your own', 'CAD 100,000 or 50,000', 'None set by IRCC'],
          ['Where you must live', 'Alberta', 'Anywhere in Canada except Quebec'],
          ['Permanent residence', 'After at least 12 months running the business, through a nomination', 'Applied for directly'],
        ],
      },
      choice: {
        options: [
          { title: 'Have a Start-up Visa file in progress?', body: 'What the pause means for applications already submitted.', cta: { label: 'Start-up Visa status', href: '/startup-visa-canada' } },
          { title: 'Waiting for the new federal pilot?', body: 'What IRCC has announced and what it has not.', cta: { label: 'High Impact Start-up Pilot', href: '/high-impact-startup-pilot' } },
        ],
      },
    },
    {
      heading: 'Is it worth trying?',
      lead: {
        type: 'whyWatch',
        why: {
          heading: 'What speaks for it',
          items: [
            'You do not need Canadian study or work experience',
            'CAD 50,000 is enough to qualify outside the two big cities',
            'No minimum net worth is published',
            'The points grid is public, so you can see what to improve',
          ],
        },
        watch: {
          heading: 'What to weigh first',
          items: [
            'Few nominations, and no published odds',
            'You pay the agency before Alberta has looked at you',
            'You move and invest before permanent residence is decided',
            'What you promise for points can bind you',
          ],
        },
      },
      body: [
        'It suits a founder with a recent degree and a real business for Alberta, who would still want that business if the nomination took longer than hoped. It does not suit someone who mainly wants a residence permit and needs a certain date.',
        'Before paying anyone, check three things in order: that you meet every minimum, that the sector and the business model are eligible, and that a designated agency takes companies at your stage.',
      ],
    },
    {
      heading: 'What we do, and what we do not',
      lead: {
        type: 'whyWatch',
        why: {
          heading: 'Our part: the business',
          items: ['Market research in Alberta', 'Business plan and financial model', 'Pitch deck and interview practice', 'Readiness for the agency’s evaluation'],
        },
        watch: {
          heading: 'Not our part',
          items: ['Immigration advice and applications: a licensed representative', 'Letters of recommendation: the designated agency', 'Invitations and nominations: Alberta', 'Permits and permanent residence: IRCC'],
        },
      },
      body: [
        'We help founders prepare the business: the research, the plan, the numbers, the pitch and the answers you will have to give yourself. We are not immigration lawyers or licensed consultants, and no one can promise you an invitation.',
        'Our fee for this stream is on the pricing page. It does not include the agency, Alberta’s and IRCC’s fees, or a licensed representative.',
      ],
    },
  ],

  faqs: [...COMMON_FAQS, ...DEEP_FAQS],
  faqGroups: [
    { heading: 'Asked most often', faqs: COMMON_FAQS },
    { heading: 'The details', faqs: DEEP_FAQS },
  ],

  closing: [
    { label: 'Compare routes for your situation', href: withLeadSource('/which-path', 'alberta-fges', 'closing') },
    { label: 'Talk to us about the business', href: withLeadSource('/contact', 'alberta-fges', 'closing') },
    { label: 'Our fee for this stream', href: '/pricing' },
    { label: 'All Alberta entrepreneur streams', href: '/pnp/alberta' },
  ],

  downloadsIntro: 'The guide as a slide deck, with the same figures, checked on 2 December 2026. Free to share with attribution; not immigration advice.',
  downloads: [
    {
      title: 'Alberta FGES in twelve slides',
      description: 'The steps, the ten minimums, where the points are, official costs, deadlines, and four weak spots in a plan.',
      file: 'visaroads-alberta-fges-guide-en.pdf',
      kind: 'pdf',
      meta: ['PDF', 'English', '12 pages'],
    },
    {
      title: 'The same deck in Persian',
      description: 'For a co-founder or family member who prefers to read it in Persian.',
      file: 'visaroads-alberta-fges-guide-fa.pdf',
      kind: 'pdf',
      meta: ['PDF', 'Persian', '12 pages'],
    },
  ],

  sources: FGES_SOURCES,
};
