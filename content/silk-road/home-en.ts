// ============================================================================
// content/silk-road/home-en.ts
// AWAITING APPROVAL — English rendering of the approved Persian v2 home.
//
// The English website v2 home (components/silk-road/home/SrHome with
// locale="en", behind siteV2TemplateFor('en', 'home')). Farjad asked that the
// other languages follow the Persian site, so every block below is the
// Persian v2 home (content/fa/silk-road-home.ts, content/fa/silk-road.ts,
// content/fa/home.ts, content/fa/team.ts) in plain English, adapted for a
// reader who is not Iranian:
//   · nothing that speaks only to Iranian applicants (Iranian documents,
//     third-country biometrics, sanctions, Persian sessions, Telegram first);
//   · consultations are held in English;
//   · no new figure, claim, price or promise. Every number is already on the
//     Persian home or an existing English page; its source is noted beside it
//     (lib/silk-road/__tests__/home-en.test.ts holds the allow-list).
// Two blocks are live English copy, unchanged, because search reads them:
// the h1 (messages/en.json → Hero) and the FAQ (HOME_FAQ_EN, also the
// FAQPage JSON-LD the /en home has always emitted).
// Company naming: "VisaRoads Inc. is an Ashavid company".
// ============================================================================
import { MAIN_CONTACT, FOUNDER } from '@/content/contact';

export type EnCta = { label: string; href: string };

/**
 * The live English home FAQ (moved here unchanged from app/[locale]/(public)/page.tsx).
 * Rendered on the page and emitted as FAQPage, so both say the same thing.
 * No VisaRoads figure appears here, by rule: thresholds are the authorities'.
 */
export const HOME_FAQ_EN: { q: string; a: string }[] = [
  {
    q: 'What is the minimum capital required?',
    // CAD 300,000 / 500,000: the live English FAQ, citing content/en/pnp-alberta.ts and content/en/pnp-manitoba.ts.
    a: "Each programme sets its own thresholds, and the official figures are on the authority's own site. Our route guides quote them with the source beside each number: Alberta's Rural Entrepreneur Stream, for example, asks for CAD 300,000 of net worth, Manitoba's Entrepreneur Pathway for CAD 500,000.",
  },
  {
    q: 'Do you guarantee success?',
    a: 'No one ethically can. We audit your case before applying, and we turn down files we do not think are ready. We do not quote odds.',
  },
  {
    q: 'Can I bring my co-founders?',
    a: "Often, yes, but each programme sets its own rules on team size and on who counts as a founder. Each route guide says what that programme's authority allows.",
  },
  {
    q: 'How long is the process?',
    a: "It depends entirely on the route, and we will not invent a number. Where an authority publishes a processing time we will show you theirs; where it does not — as is the case for Canada's Start-up Visa, which is paused — there is no figure to give.",
  },
];

/** The hero (content/fa/home.ts → hero, content/fa/silk-road.ts, content/fa/silk-road-home.ts). */
export const heroEn = {
  /** The live h1, unchanged: messages/en.json → Hero.title_first / title_second. The second line is the gold one. */
  headline: ['Startup Visa', 'mentorship.'] as const,
  sub: 'To move through an entrepreneur route, you have to be able to defend your business. Together we work out which route fits, prepare the plan and the financial model, and rehearse your presentation to the evaluating body.',
  /** Label: messages/en.json → Hero.cta. Path: the Persian hero's /which-path. */
  primary: { label: 'Find your route', href: '/which-path' } as EnCta,
  /** content/fa/team.ts → hero.cta («گفت‌وگو با تیم» → /contact). */
  secondary: { label: 'Talk to the team', href: '/contact' } as EnCta,
  /** /en/which-path's own line ("Free · 7 questions · 3 minutes"): the English /which-path is still the seven-question assessment. */
  note: 'Free · 7 questions · 3 minutes',
  positioning: 'Business mentorship, not immigration legal services. The admission decision rests with the evaluating body.',
  /** content/fa/silk-road.ts → imageAlt.home. */
  imageAlt: 'A navy travel bag with a yellow tag on a railway platform',
  roadmap: {
    heading: 'From idea to a defensible pitch',
    /** content/fa/silk-road-home.ts → heroIntro. */
    intro: 'A startup and startup visa mentor team: from idea to MVP, and into international markets.',
    steps: [
      { n: '01', title: 'Set your route', body: "We put your team, product and resources next to the destination's criteria.", output: 'Route choice and the gaps to close' },
      { n: '02', title: 'Document your business', body: 'We turn your business assumptions into a clear plan and numbers you can explain.', output: 'Business plan and financial model' },
      { n: '03', title: 'Get ready to present', body: 'We rehearse the pitch until you are ready for questions on market, competitors and revenue.', output: 'Pitch deck and interview practice' },
    ],
    cta: { label: 'See the mentorship programme', href: '/mentorship' } as EnCta,
  },
  routesLabel: 'Routes you prepare for',
  /** The Persian hero's four route chips, on their English paths (lib/nav.ts → NAV.en). */
  routes: [
    { label: 'Denmark', href: '/country/denmark' },
    { label: 'Netherlands', href: '/europe/netherlands' },
    { label: 'Finland', href: '/country/finland' },
    { label: 'Canada', href: '/pnp' },
  ] as EnCta[],
};

/** content/fa/home.ts → ticker. */
export const tickerEn = ['Business plan', 'Financial model', 'Pitch deck', 'Interview practice', 'Route choice'];

/**
 * «ما که هستیم» (content/fa/silk-road-home.ts → proof): Farjad's own figures,
 * given for the home page on 15 Dec 2026. Same values, same order.
 */
export const proofEn = {
  eyebrow: 'Who we are',
  heading: 'Startup specialists, from idea to international market',
  lead: 'We are a startup and startup visa mentor team. We grow teams to enter international markets; our specialty is taking an idea to an MVP, and we know international markets up close.',
  stats: [
    { value: 5, prefix: '', suffix: ' years', label: 'in this market' },
    { value: 50, prefix: '', suffix: '+', label: 'startup visa teams we have mentored' },
    { value: 30, prefix: 'about ', suffix: '', label: 'more teams, in startup mentorship only' },
    { value: 300, prefix: 'about ', suffix: '', label: 'founders in these teams' },
    { value: 5000, prefix: '', suffix: '+', label: 'online sessions in the last four years; 99% of our sessions are online' },
    // Persian: «حدود ۵ میلیون دلار» — Canadian dollars, confirmed by Farjad on 15 Dec 2026.
    { value: 5, prefix: 'about CA$', suffix: ' million', label: 'raised by our teams' },
  ],
  declined: { value: 300, text: 'We have turned down close to 300 teams. We focus on quality and on real teams.' },
};

/** «ما دقیقاً چه کار می‌کنیم؟» as five stops (content/fa/silk-road-home.ts → journey; weeks from content/fa/mentorship.ts). */
export const journeyEn = {
  heading: 'What exactly do we do?',
  lead: 'VisaRoads is a mentorship programme for startup teams applying through startup visa and entrepreneur immigration routes: Denmark, the Netherlands, Finland and Canada. We do not file immigration cases; we make sure your case is worth filing.',
  bringLabel: 'What you bring',
  getLabel: 'What you get',
  listLabel: 'How we work with you',
  stepOf: 'Step {i} of {n}',
  steps: [
    {
      title: 'A free conversation',
      when: 'Before we start',
      bring: 'Your idea or business, your team and your questions.',
      get: 'A clear picture of where you stand today, and the next step.',
      link: { label: 'Book a call', href: '/book-meeting' },
    },
    {
      title: 'Choosing the route',
      when: 'Week 1',
      bring: 'Your team, product, language and capital as they are today.',
      get: 'An honest diagnosis and a route that fits your situation. If a route is not for you, we tell you that week.',
      link: { label: 'Find your route', href: '/which-path' },
    },
    {
      title: 'The application package',
      when: 'Weeks 2 to 6',
      bring: 'Your numbers, your customers and your market evidence.',
      get: "A business plan, financial model and pitch deck, to the standard the destination's evaluating body reads.",
    },
    {
      title: 'Interview practice',
      when: 'Week 7',
      bring: 'Time to rehearse, in English.',
      get: 'A simulation of the evaluation meeting, with the real questions evaluators ask.',
    },
    {
      title: 'Submission to the evaluating body',
      when: 'Week 8',
      bring: "The finished package and the team's documents.",
      get: "Together we prepare and send your business application to the destination's evaluating body, and you leave with a plan for entering the market in the months that follow.",
    },
  ] as { title: string; when: string; bring: string; get: string; link?: EnCta }[],
  /** content/fa/home.ts → service.cta («برنامه‌ی هشت هفته‌ای منتورشیپ»). */
  cta: { label: 'The eight-week mentorship programme', href: '/mentorship' } as EnCta,
};

/** The atlas head (content/fa/silk-road-home.ts → atlasHead). /en/destinations does not exist, so there is no "all destinations" link. */
export const atlasHeadEn = {
  heading_1: 'Every destination,',
  heading_2: 'its own evaluating body.',
  sub: 'Each country has its own evaluating body and its own criteria. Preparing for the Danish panel is not the same as preparing for a Canadian province, and our first job is to choose the right route with you.',
  scrollBack: 'Previous destinations',
  scrollMore: 'More destinations',
  label: 'Destinations',
};

/**
 * The atlas strips: the Persian atlas's destinations on their English paths
 * (lib/nav.ts → NAV.en), with the same licensed photos (public/fa/img) and
 * the Persian alt text in English. Israel, which the Persian home leaves out
 * because the route is closed to Iranian passports, is shown here.
 * Body and link text come from each English guide's own metadata
 * (lib/silk-road/atlas-en.ts), never from this file.
 */
export const atlasDestinationsEn: { key: string; name: string; href: string; statusFrom?: string; image: string; imageAlt: string }[] = [
  { key: 'denmark', name: 'Denmark', href: '/country/denmark', image: 'denmark', imageAlt: 'Nyhavn harbour, Copenhagen, Denmark' },
  { key: 'netherlands', name: 'Netherlands', href: '/europe/netherlands', image: 'netherlands', imageAlt: 'Narrow canal houses, Amsterdam, the Netherlands' },
  { key: 'finland', name: 'Finland', href: '/country/finland', image: 'finland', imageAlt: 'Helsinki Cathedral, Finland' },
  { key: 'estonia', name: 'Estonia', href: '/europe/estonia', image: 'estonia', imageAlt: "A cobbled street in Tallinn's Old Town, Estonia" },
  { key: 'italy', name: 'Italy', href: '/country/italy', image: 'italy', imageAlt: 'Florence and the river Arno, Italy' },
  { key: 'spain', name: 'Spain', href: '/europe/spain', image: 'spain', imageAlt: 'The Metropolis building on Gran Vía, Madrid, Spain' },
  { key: 'belgium', name: 'Belgium', href: '/europe/belgium', image: 'belgium', imageAlt: 'The Antwerp skyline with the Cathedral of Our Lady, Belgium' },
  { key: 'bulgaria', name: 'Bulgaria', href: '/europe/bulgaria', image: 'bulgaria', imageAlt: 'The domes of Alexander Nevsky Cathedral, Sofia, Bulgaria' },
  { key: 'uk', name: 'United Kingdom', href: '/uk/innovator-founder', image: 'uk', imageAlt: 'The Houses of Parliament and Big Ben across Westminster Bridge and the Thames, London, United Kingdom' },
  { key: 'canada', name: 'Canada', href: '/pnp', statusFrom: '/startup-visa-canada', image: 'pnp', imageAlt: 'A misty lake in Banff National Park, Alberta, Canada' },
  { key: 'usa', name: 'United States', href: '/country/usa', image: 'usa', imageAlt: 'The west front of the United States Capitol, Washington, D.C.' },
  { key: 'chile', name: 'Chile', href: '/start-up-chile', image: 'chile', imageAlt: 'The Santiago skyline with the Andes, Chile' },
  { key: 'turkey', name: 'Türkiye', href: '/country/turkey', image: 'turkey', imageAlt: 'The Istanbul skyline on the Bosphorus, Türkiye' },
  { key: 'australia', name: 'Australia', href: '/country/australia', image: 'australia', imageAlt: 'Sydney Opera House and Harbour Bridge at sunset, Australia' },
  { key: 'israel', name: 'Israel', href: '/country/israel', image: 'israel', imageAlt: 'The Tel Aviv skyline and its rocky shore, Israel' },
];

/** Suffix of an atlas strip's guide link: "Denmark Startup Visa guide". */
export const atlasGuideSuffix = 'guide';

/**
 * The live English home's Canada row, unchanged (its five province links and
 * its label), now under the atlas.
 */
export const canadaProvincesEn = {
  label: 'Canada · Entrepreneur PNP',
  ariaLabel: 'Canada entrepreneur provinces',
  links: [
    { label: 'Alberta', href: '/pnp/alberta' },
    { label: 'Manitoba', href: '/pnp/manitoba' },
    { label: 'Nova Scotia', href: '/pnp/nova-scotia' },
    { label: 'New Brunswick', href: '/pnp/new-brunswick' },
    { label: 'Prince Edward Island', href: '/pnp/pei' },
  ] as EnCta[],
};

/**
 * The band under the atlas. The Persian band describes the Persian route map;
 * the English /which-path is still the seven-question assessment, so the band
 * uses its English words (lib/nav.ts → NAV.en.start.quiz, /en/which-path).
 */
export const quizBandEn = {
  card: {
    eyebrow: 'Free · 7 questions · 3 minutes',
    title: 'Not sure where to start?',
    body: 'Seven questions on team, money and timing. You get a suggested route.',
    href: '/which-path',
  },
  action: 'Find my route',
};

/** The team band (content/fa/team.ts → hero, content/fa/silk-road-home.ts → founderNote). */
export const teamEn = {
  eyebrow: 'Team · VisaRoads',
  headline: 'The people on the other side of the table',
  sub: 'Each of us has built, scaled or evaluated a company. We are not immigration lawyers: we sit on the business side of the table and prepare founders for the assessment of designated organizations and investment committees.',
  founder: {
    quote: 'The evaluator reads your business first, then the form.',
    body: [
      'To many agencies you are a file number. To us you are a founder who will sit in front of a committee and defend a business, and our job is to prepare you for that meeting.',
      'When I was building my first company, there was nowhere like this to turn to. That is why I built VisaRoads.',
    ],
    name: 'Farjad',
    role: 'Founder · VisaRoads',
    /** The Persian note links his Telegram; English readers get LinkedIn (content/contact.ts → FOUNDER) and the main WhatsApp line. */
    linkedin: { label: 'Farjad on LinkedIn', href: FOUNDER.linkedin } as EnCta,
  },
  listLabel: 'Team members',
  talk: { label: 'Talk to the team', href: '/contact' } as EnCta,
  all: { label: 'Meet the whole team', href: '/team' } as EnCta,
  photoAlt: (name: string) => `Photo of ${name}`,
};

/** content/fa/home.ts → journal. */
export const journalEn = {
  label: 'Journal',
  heading_1: 'Latest',
  heading_2: 'analysis.',
  all: 'All articles',
  cover: 'Journal',
};

/** content/fa/silk-road.ts → liveHome (FAQ heading and its link). The items are HOME_FAQ_EN. */
export const faqHeadEn = {
  heading: 'Common questions',
  all: { label: 'All frequently asked questions', href: '/faq' } as EnCta,
};

export type EnChannel = {
  icon: 'telegram' | 'phone' | 'map' | 'booking' | 'email';
  title: string;
  body: string;
  cta: EnCta;
  external?: boolean;
};

/**
 * «پنج راه برای رسیدن به ما» (content/fa/silk-road-home.ts → channels), in an
 * order for a reader who does not live on Telegram: the free session first,
 * then phone, email, the assessment and Telegram. The Persian webinar card is
 * left out: /en/webinar is a Persian-language meetup.
 */
export const channelsEn = {
  label: 'Start a conversation',
  heading: 'Five ways to reach us',
  items: [
    {
      icon: 'booking',
      title: 'Free consultation',
      body: 'A one-to-one session about your situation and the road ahead, free and in English.',
      cta: { label: 'Book a session', href: '/book-meeting' },
    },
    {
      icon: 'phone',
      title: 'WhatsApp and phone',
      body: 'Our main line, for calls and WhatsApp.',
      cta: { label: MAIN_CONTACT.phone, href: MAIN_CONTACT.whatsapp },
      external: true,
    },
    {
      icon: 'email',
      title: 'Email',
      body: 'For anything longer than a quick question.',
      cta: { label: MAIN_CONTACT.email, href: `mailto:${MAIN_CONTACT.email}` },
    },
    {
      icon: 'map',
      title: 'Find your route',
      body: 'Seven questions on team, money and timing. You get a suggested route.',
      cta: { label: 'Find my route', href: '/which-path' },
    },
    {
      icon: 'telegram',
      title: 'Telegram',
      body: 'Ask a short question in the chat.',
      cta: { label: MAIN_CONTACT.telegramHandle, href: MAIN_CONTACT.telegram },
      external: true,
    },
  ] as EnChannel[],
};

/**
 * The closing band (content/fa/silk-road-home.ts → homeClosing). The free
 * session: /en/book-meeting ("Free 60 Min Appointments", "Google Meet").
 */
export const closingEn = {
  kicker: 'Taking on new teams',
  title: "Let's spend an hour on your team",
  body: 'The first session is free and online, on Google Meet, and held in English. We go through your team and your business together and make the next step clear. If you only have a short question, send it on WhatsApp.',
  primary: { label: 'Book the free session', href: '/book-meeting' } as EnCta,
  secondary: { label: 'Message us on WhatsApp', href: MAIN_CONTACT.whatsapp } as EnCta,
};

/** Interface words with no claim. */
export const uiEn = {
  motionPause: 'Pause motion',
  motionResume: 'Resume motion',
};
