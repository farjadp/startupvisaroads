// ============================================================================
// content/fa/topics.ts
// The Persian guide lane's topic backlog.
//
// WHY THIS EXISTS
// Left to itself the planner invents topics from the site's own pages, which
// produces competent articles about whatever the site already covers — in
// practice, Canada. The Persian magazine only earns its place by answering
// questions an Iranian founder actually types, several of which have no
// English equivalent at all and which no English article on this site will
// ever cover: moving money under sanctions, where the interview happens when
// there is no embassy, what a "مؤسسه مهاجرتی" is really selling.
//
// So a human picks the query, the audience and the pages each piece must link
// to, and the model writes to that brief instead of choosing it. Every field
// here maps onto the planner's Brief type unchanged.
//
// Each topic states its `audience` for the same reason: a brief that cannot
// say who it is for produces prose for nobody.
// ============================================================================
import type { Brief } from '@/lib/autopilot/planner';
import { sameSubject } from '@/lib/autopilot/text';
import { classify, pickDiverse, type Destination, type Family, type Tagged } from '@/lib/autopilot/diversity';
import { classifyPillar, type Pillar } from '@/lib/autopilot/pillars';

export type FaTopic = Brief & {
  /** Stable id, so a topic can be tracked across runs. */
  slug: string;
  /** Who this is written for. Documentation of intent, never rendered. */
  audience: string;
  /**
   * What kind of article this is and where it is about. Required, because the
   * picker cannot keep the blog varied on a topic it cannot place — see
   * lib/autopilot/diversity.ts for why this exists.
   */
  family: Family;
  destination: Destination;
};

export const FA_TOPICS: FaTopic[] = [
  {
    slug: 'funds-under-sanctions',
    family: 'iranian-practicalities',
    destination: 'general',
    category: 'European Visas',
    workingTitle: 'اثبات تمکن مالی برای ویزای استارتاپ وقتی حساب ایرانی دارید',
    angle:
      'The settlement-funds requirement is published by each authority and is not negotiable; what is specific to an Iranian applicant is evidencing it. Explain what Denmark and Finland actually ask for as proof, cite each authority for the figure, and then treat the Iranian side — which account, in whose name, how long it must have been held, why a sudden deposit reads badly — as practical guidance rather than as a claim about the programme. Say plainly where we cannot advise: we do not move money and do not advise on sanctions compliance.',
    whyNow:
      'It is the first question every Iranian founder asks and the one most likely to end an application before it starts.',
    primaryKeyword: 'اثبات تمکن مالی ویزای استارتاپ',
    secondaryKeywords: ['تمکن مالی دانمارک', 'تمکن مالی فنلاند', 'انتقال وجه از ایران', 'حساب بانکی برای مهاجرت'],
    searchQueryEn: 'proof of funds startup visa Denmark Finland requirement',
    mustLink: ['/europe/denmark', '/europe/finland', '/mentorship'],
    imageScenes: [
      'An empty bank vestibule with a queue rail and a bare counter edge, flat overcast daylight',
      'A single unmarked steel deposit box door in a plain wall, shallow depth of field',
    ],
    depth: 'deep',
    audience: 'An Iranian founder with savings inside Iran who has read the funds requirement and cannot see how to evidence it.',
  },
  {
    slug: 'where-to-interview',
    family: 'iranian-practicalities',
    destination: 'general',
    category: 'Global Talent & Compliance',
    workingTitle: 'کجا باید بیومتریک و مدارک ویزای استارتاپ را ارائه کنید؟',
    angle:
      'Iranian applicants cannot submit in Tehran for most of these routes, so the practical route runs through Dubai, Yerevan, Ankara or Tbilisi. Lay out what determines the choice — appointment availability, the transit visa the city itself needs, cost, and how long the file waits — without stating any appointment rule as though it came from the authority unless it is cited. Every programme claim links to the authority; everything else is described as what applicants report.',
    whyNow:
      'Founders pick a programme first and discover the submission problem afterwards, when the plan is already built around it.',
    primaryKeyword: 'مصاحبه و بیومتریک ویزای استارتاپ برای ایرانیان',
    secondaryKeywords: ['سفارت دانمارک برای ایرانیان', 'ویزای استارتاپ از دبی', 'بیومتریک ایروان', 'ارائه مدارک آنکارا'],
    searchQueryEn: 'biometrics appointment Iranian applicants Dubai Yerevan Ankara Tbilisi',
    mustLink: ['/europe/netherlands', '/europe/estonia', '/which-path'],
    imageScenes: [
      'An airport departure hall seating row at dawn, empty, one dark holdall on a seat',
      'A plain waiting-room corridor with numbered doors and a row of empty chairs, even light',
    ],
    depth: 'standard',
    audience: 'A founder inside Iran who has chosen a route and now has to work out, physically, where the file gets submitted.',
  },
  {
    slug: 'mentorship-vs-agency',
    family: 'route-decision',
    destination: 'general',
    category: 'Mentorship & Business Planning',
    workingTitle: 'تفاوت منتورشیپ استارتاپ با «مؤسسه مهاجرتی» در چیست؟',
    angle:
      'Name the difference in terms of what is actually sold: an agency sells a filing, a mentor prepares the business the evaluating body reads. Give the reader concrete tests they can apply to anyone selling them a service — a guaranteed outcome, a success rate, a promise about processing time, a fee tied to approval rather than work. Be explicit that we are not immigration lawyers and do not file applications, because a piece about trust that is vague about its own author is worthless.',
    whyNow:
      'The Persian-language market for this is full of guarantees that nobody can make, and the reader has no way to tell the difference.',
    primaryKeyword: 'مؤسسه مهاجرتی یا منتور استارتاپ',
    secondaryKeywords: ['کلاهبرداری مهاجرتی', 'وکیل مهاجرت استارتاپ ویزا', 'تضمین اقامت', 'انتخاب مشاور مهاجرت'],
    searchQueryEn: 'immigration agency vs startup mentor difference what to check',
    mustLink: ['/mentorship', '/canada-startup-visa', '/about'],
    imageScenes: [
      'Two plain chairs facing each other across a bare oak table by a tall window, nothing on the table',
      'A blank contract page and an uncapped pen on a desk, nothing legible, soft side light',
    ],
    depth: 'standard',
    audience: 'A founder deciding who to pay, who has heard three different guarantees from three different offices.',
  },
  {
    slug: 'iranian-documents',
    family: 'iranian-practicalities',
    destination: 'general',
    category: 'Global Talent & Compliance',
    workingTitle: 'مدارک ایرانی برای پرونده‌ی استارتاپ ویزا: چه چیزی لازم است؟',
    angle:
      'Walk the document set an Iranian file actually needs — certified translation, education verification, the company registration notice in روزنامه رسمی for a founder who already has a company — and the order to do them in, because several expire and several depend on each other. Tie each requirement to the authority that asks for it and cite it; where the requirement is Iranian-side procedure rather than the programme, say so.',
    whyNow:
      'Document preparation is the longest lead time in the whole process and the part founders start last.',
    primaryKeyword: 'ترجمه رسمی مدارک برای ویزای استارتاپ',
    secondaryKeywords: ['تأییدیه تحصیلی', 'روزنامه رسمی شرکت', 'مدارک شرکت برای مهاجرت', 'دارالترجمه رسمی'],
    searchQueryEn: 'certified translation education verification documents startup visa application',
    mustLink: ['/europe/finland', '/pnp/new-brunswick', '/faq'],
    imageScenes: [
      'A brass embossing seal on a bare counter, one worn leather satchel beside it',
      'A flat file drawer half open showing tabbed dividers, cool even light',
    ],
    depth: 'standard',
    audience: 'A founder who has been accepted in principle and now has six weeks of paperwork nobody warned them about.',
  },
  {
    slug: 'denmark-or-finland',
    family: 'route-decision',
    destination: 'general',
    category: 'European Visas',
    workingTitle: 'ویزای استارتاپ دانمارک یا فنلاند؟ مقایسه برای تیم ایرانی',
    angle:
      'A side-by-side for a founder choosing between the two routes the site leads with. Compare on the axes that actually decide it: whether you have a co-founder at all (Finland requires two, Denmark accepts one), who evaluates and how long they take, the settlement funds per founder, and what the permit converts into. Every figure carries its authority. End by pointing at the assessment rather than asserting which route is better, because that depends on facts the article does not have.',
    whyNow:
      'These are the two routes the site now leads with, and the choice between them is the most common question after the Canada programme closed.',
    primaryKeyword: 'ویزای استارتاپ دانمارک یا فنلاند',
    secondaryKeywords: ['مقایسه ویزای استارتاپ اروپا', 'استارتاپ ویزا فنلاند شرایط', 'استارتاپ ویزا دانمارک هزینه', 'بهترین کشور استارتاپ ویزا'],
    searchQueryEn: 'Denmark vs Finland startup visa comparison founders requirements',
    mustLink: ['/europe/denmark', '/europe/finland', '/which-path'],
    imageScenes: [
      'A fork in a wet cobbled street between two plain brick facades, overcast northern light',
      'Two identical empty desks side by side in a bare room, one window between them',
    ],
    depth: 'standard',
    audience: 'A founder who has narrowed it to two European routes and needs the axes that actually separate them.',
  },
  // ── Second batch, 6 Sep 2026 ────────────────────────────────────────────
  // Written against the keyword set Farjad named as the ones that matter, and
  // their combinations. Each targets one query rather than several, because a
  // page that chases «استارتاپ ویزا» and «مهاجرت به کانادا» at once ranks for
  // neither.
  {
    slug: 'what-is-startup-visa',
    family: 'route-mechanics',
    destination: 'general',
    category: 'European Visas',
    workingTitle: 'ویزای استارتاپ چیست و کدام کشورها هنوز آن را می‌دهند؟',
    angle:
      'The pillar for the bare query. Define what a startup visa is and what separates it from an investment or skilled-worker route: a body evaluates the business, not the applicant\'s savings alone. Then the five routes that are actually open — Denmark, the Netherlands, Finland, Estonia, and entrepreneur streams in Atlantic Canada — with one line each on who evaluates and what they want. Say plainly that the Canadian Start-up Visa is closed to new applications, because a reader arriving on this query in Persian usually believes it is open. Every programme claim cites its authority.',
    whyNow: 'It is the broadest Persian query on the subject and the site has no page written for it.',
    primaryKeyword: 'ویزای استارتاپ',
    secondaryKeywords: ['استارتاپ ویزا', 'ویزای استارتاپ چیست', 'کشورهای دارای ویزای استارتاپ', 'شرایط ویزای استارتاپ'],
    searchQueryEn: 'what is a startup visa which countries offer it',
    mustLink: ['/europe/finland', '/europe/denmark', '/which-path'],
    imageScenes: [
      'A row of five plain wooden doors along a bare corridor, even daylight, none of them marked',
      'An empty departures board frame in a quiet hall, the panels blank, cool light',
    ],
    depth: 'deep',
    audience: 'Someone at the very start, who has heard the term and does not yet know it is several different programmes.',
  },
  {
    slug: 'canada-startup-visa-status',
    family: 'route-mechanics',
    destination: 'canada',
    category: 'Canada Startup Visa',
    workingTitle: 'استارتاپ ویزای کانادا در ۲۰۲۶: چه چیزی بسته شد و چه ماند؟',
    angle:
      'The highest-intent Persian query on this site, and the one where being wrong costs the reader the most: most people searching it believe the programme is open. State the closure and its dates, describe the announced high-impact pilot without implying a date nobody has published, and route the reader to what is actually open. Do not soften it — a reader who leaves this page still planning around the old programme has been failed.',
    whyNow: 'People are still searching it monthly and still being sold preparation for a programme that stopped taking applications.',
    primaryKeyword: 'استارتاپ ویزای کانادا',
    secondaryKeywords: ['ویزای استارتاپ کانادا', 'مهاجرت به کانادا', 'استارتاپ ویزا کانادا ۲۰۲۶', 'برنامه پایلوت کانادا'],
    searchQueryEn: 'Canada start-up visa 2026 closed status pilot',
    mustLink: ['/canada-startup-visa', '/pnp/new-brunswick', '/which-path'],
    imageScenes: [
      'A closed corrugated steel shutter on a concrete threshold, flat grey light',
      'A single empty chair facing a bare counter in a plain office, no signage',
    ],
    depth: 'standard',
    audience: 'A founder who has been preparing for the Canadian route and does not know it closed.',
  },
  {
    slug: 'canada-entrepreneur-after-suv',
    family: 'route-decision',
    destination: 'canada',
    category: 'Canada PNP',
    workingTitle: 'مهاجرت کارآفرینی به کانادا وقتی استارتاپ ویزا بسته است',
    angle:
      'The route that survives: provincial entrepreneur streams, New Brunswick and Nova Scotia specifically. Set out what they ask that the startup visa did not — net worth, an investment, a language band, an age range, living in the province — and be honest that this is a different kind of programme aimed at a different kind of applicant, not a substitute. Cite each province for its own figures.',
    whyNow: 'It is the first question every reader of the closure article asks next.',
    primaryKeyword: 'مهاجرت به کانادا از راه کارآفرینی',
    secondaryKeywords: ['کارآفرینی', 'مهاجرت به کانادا', 'برنامه استانی کانادا', 'نیوبرانزویک کارآفرینی'],
    searchQueryEn: 'Canada entrepreneur immigration provincial streams New Brunswick Nova Scotia',
    mustLink: ['/pnp', '/pnp/new-brunswick', '/pnp/nova-scotia'],
    imageScenes: [
      'A red-brick harbour warehouse doorway in morning fog, a dark coat on a hook inside',
      'A wide empty small-town main street under overcast sky, shopfronts closed',
    ],
    depth: 'standard',
    audience: 'A founder with capital who has just learned the startup visa is closed to them.',
  },
  {
    slug: 'netherlands-facilitator',
    family: 'route-mechanics',
    destination: 'netherlands',
    category: 'European Visas',
    workingTitle: 'استارتاپ ویزای هلند: فسیلیتیتور چه کسی است و چرا تعیین‌کننده است؟',
    angle:
      'The Dutch route turns on one decision the other routes do not have: a signed agreement with an RVO-approved facilitator, who then stands behind the business for a year. Explain what a facilitator does, what RVO checks, what the permit converts into after twelve months, and how to judge one before signing — because choosing badly is the single most expensive mistake available on this route. Cite RVO and IND for anything about the programme itself.',
    whyNow: 'The Netherlands is one of the four routes the site leads with and has no Persian article of its own.',
    primaryKeyword: 'استارتاپ ویزای هلند',
    secondaryKeywords: ['ویزای استارتاپ هلند', 'فسیلیتیتور هلند', 'RVO', 'مهاجرت به هلند'],
    searchQueryEn: 'Netherlands startup visa facilitator RVO requirements',
    mustLink: ['/europe/netherlands', '/mentorship', '/which-path'],
    imageScenes: [
      'A narrow brick warehouse doorway with a matte black steel door beside still canal water',
      'Two chairs at a bare table by a tall window, a closed folder between them',
    ],
    depth: 'standard',
    audience: 'A founder comparing European routes who keeps seeing the word "facilitator" and does not know what it commits them to.',
  },
  {
    slug: 'estonia-mvp',
    family: 'founder-craft',
    destination: 'estonia',
    category: 'European Visas',
    workingTitle: 'استارتاپ ویزای استونی: چرا بدون MVP پرونده رد می‌شود؟',
    angle:
      'Estonia is the fastest decision in Europe and the strictest about one thing: there has to be a product. Explain what the Startup Committee looks at, why an idea on paper does not pass, what the D-visa and the residence permit each give, and the monthly funds. Be clear that speed is not looseness — the committee refuses quickly too. Cite Startup Estonia.',
    whyNow: 'Estonia is the cheapest and quickest route the site covers, and the one most often misunderstood as the easiest.',
    primaryKeyword: 'استارتاپ ویزای استونی',
    secondaryKeywords: ['ویزای استارتاپ استونی', 'مهاجرت به استونی', 'Startup Committee', 'MVP برای ویزای استارتاپ'],
    searchQueryEn: 'Estonia startup visa MVP requirement startup committee',
    mustLink: ['/europe/estonia', '/which-path', '/mentorship'],
    imageScenes: [
      'A limestone city wall corner meeting a plate-glass facade, cool flat light',
      'A plain workbench with a partly assembled device under an angled lamp, nothing legible',
    ],
    depth: 'standard',
    audience: 'A solo founder with a working prototype looking for the fastest route into Europe.',
  },
  {
    slug: 'move-to-finland',
    family: 'route-mechanics',
    destination: 'finland',
    category: 'European Visas',
    workingTitle: 'مهاجرت به فنلاند از راه استارتاپ: از ایده تا اقامت دائم',
    angle:
      'Written for the broader query rather than the permit alone: what the whole path looks like, from the Business Finland eligibility statement through the residence permit to permanent residence and eventually citizenship, with the honest gaps — the two-founder requirement that stops solo applicants, the monthly funds per founder, the language question that arrives later. Cite Migri and Business Finland separately, because they decide different things.',
    whyNow: 'Finland leads the site and the Persian search is for the country, not for the permit\'s name.',
    primaryKeyword: 'مهاجرت به فنلاند',
    secondaryKeywords: ['استارتاپ ویزای فنلاند', 'ویزای استارتاپ فنلاند', 'اقامت دائم فنلاند', 'Business Finland'],
    searchQueryEn: 'move to Finland startup permit path to permanent residence',
    mustLink: ['/europe/finland', '/which-path', '/mentorship'],
    imageScenes: [
      'A weathered timber dock reaching into still grey water, birch at the frame edge',
      'An empty tram shelter in soft snow light, steel and glass, nothing legible',
    ],
    depth: 'standard',
    audience: 'Someone who has decided on the country before the programme and needs the whole arc.',
  },
  {
    slug: 'move-to-denmark',
    family: 'route-mechanics',
    destination: 'denmark',
    category: 'European Visas',
    workingTitle: 'مهاجرت به دانمارک با استارتاپ ویزا: مسیر و هزینه‌ی واقعی',
    angle:
      'The country-level query for Denmark. The expert panel and what it reads, the one-founder allowance that separates Denmark from Finland, the first-year funds, the permit length and renewal, and what living costs actually look like against them. Cite nyidanmark and the Danish Business Authority for the programme; mark anything about cost of living as an estimate rather than a rule.',
    whyNow: 'Denmark accepts a single founder, which makes it the realistic European route for a solo applicant, and the Persian search is for the country.',
    primaryKeyword: 'مهاجرت به دانمارک',
    secondaryKeywords: ['استارتاپ ویزای دانمارک', 'ویزای استارتاپ دانمارک', 'Start-up Denmark', 'هزینه زندگی دانمارک'],
    searchQueryEn: 'move to Denmark startup visa expert panel cost',
    mustLink: ['/europe/denmark', '/which-path', '/mentorship'],
    imageScenes: [
      'A dark timber harbour building wall with one small mooring cleat, overcast',
      'A bicycle leaning against a pale brick wall on wet cobblestones',
    ],
    depth: 'standard',
    audience: 'A solo founder who cannot meet Finland\'s two-founder rule and is looking at Denmark instead.',
  },
  {
    slug: 'move-to-usa-niw',
    family: 'route-mechanics',
    destination: 'usa',
    category: 'USA Business & Talent',
    workingTitle: 'مهاجرت به آمریکا برای بنیان‌گذاران: EB-2 NIW چه می‌خواهد؟',
    angle:
      'The US query, answered without pretending the obstacles are not there. What a national interest waiver actually asks for in evidence, why it suits researchers and technical founders more than early-stage product ideas, and — stated plainly, not buried — the entry restrictions that apply to Iranian nationals and the three scenarios by where the applicant currently lives. Cite USCIS for the programme. This paragraph in particular must be re-checked against current policy at every review.',
    whyNow: 'It is one of the most searched Persian immigration queries and the one where a stale claim does the most damage.',
    primaryKeyword: 'مهاجرت به آمریکا',
    secondaryKeywords: ['EB-2 NIW', 'ویزای آمریکا برای بنیان‌گذار', 'مهاجرت کاری آمریکا', 'اقامت آمریکا از راه استعداد'],
    searchQueryEn: 'EB-2 NIW national interest waiver founders evidence requirements',
    mustLink: ['/usa-eb2-niw', '/which-path', '/mentorship'],
    imageScenes: [
      'A laboratory glass door slightly ajar, matte aluminium frame, cool even light',
      'A university corridor with tall windows and a polished concrete floor, empty',
    ],
    depth: 'standard',
    audience: 'A researcher or technical founder weighing the US against Europe.',
  },
  {
    slug: 'what-a-startup-visa-mentor-does',
    family: 'founder-craft',
    destination: 'general',
    category: 'Mentorship & Business Planning',
    workingTitle: 'منتور استارتاپ ویزا دقیقاً چه کاری برای شما انجام می‌دهد؟',
    angle:
      'Not a comparison against agencies — that piece exists — but a plain account of the work. What an evaluating body actually reads: the business plan, the financial model, the pitch deck, the interview. What each of those has to contain to survive a panel, in what order they get built, and how long it honestly takes. Bound every claim about the programme to its authority, and every claim about our own work to BRAND_FACTS. Say what a mentor cannot do: file the application, guarantee an outcome, or move money.',
    whyNow:
      'The phrase is searched by people who have already decided they need help and are trying to work out what they are buying.',
    primaryKeyword: 'منتور استارتاپ ویزا',
    secondaryKeywords: ['مشاور استارتاپ ویزا', 'بیزینس پلن برای ویزای استارتاپ', 'آمادگی مصاحبه استارتاپ ویزا', 'پیچ دک مهاجرت'],
    searchQueryEn: 'startup visa mentor what they do business plan pitch deck',
    mustLink: ['/mentorship', '/europe/denmark', '/which-path'],
    imageScenes: [
      'A single dry-erase marker resting on an empty aluminium tray against a plain wall',
      'A bare oak desk with a closed laptop and a single matte ceramic cup, cool overcast light',
    ],
    depth: 'standard',
    audience: 'A founder who has decided to get help and wants to know what the work actually is before paying for it.',
  },
  // ── Added 14 Sep 2026 ──────────────────────────────────────────────────────
  // The backlog above was eleven "startup visa + something" titles out of
  // fourteen, and the Persian blog published exactly that, back to back.
  // These widen it to the rest of a founder's move: living there, building
  // the company, money, work, and the market they are walking into. Every
  // figure-shaped claim is left to the writer to cite from the authority; the
  // angles say what to explain, never what the number is.
  {
    slug: 'housing-helsinki',
    family: 'life-in-destination',
    destination: 'finland',
    category: 'European Visas',
    workingTitle: 'پیدا کردن خانه در هلسینکی برای خانواده‌ی تازه‌وارد',
    angle:
      'The residence permit is the part founders plan for; the flat is the part that decides the first three months. Explain how renting works in the Helsinki region for someone with no Finnish credit history — what landlords ask for, why a deposit and a local reference matter, the difference between the rental market and the city housing queue, and the order to do things in (address, registration, bank). State no rent levels as fact; point to the official and city sources for current figures.',
    whyNow: 'A founder whose permit is approved in autumn arrives into the tightest part of the rental year with no local history to show.',
    primaryKeyword: 'اجاره خانه در هلسینکی',
    secondaryKeywords: ['زندگی در فنلاند', 'مسکن در فنلاند برای مهاجران', 'ثبت آدرس در فنلاند'],
    searchQueryEn: 'how to rent an apartment in Helsinki as a newcomer without credit history',
    mustLink: ['/europe/finland', '/which-path', '/faq'],
    imageScenes: [
      'A bare apartment hallway with a pale wooden floor and a tall window onto snowy rooftops, cool morning light',
      'An empty tram stop beside low apartment blocks on a grey Helsinki afternoon',
    ],
    depth: 'standard',
    audience: 'A founder who has, or expects, a Finnish permit and is bringing a partner and children.',
  },
  {
    slug: 'schools-denmark',
    family: 'life-in-destination',
    destination: 'denmark',
    category: 'European Visas',
    workingTitle: 'مدرسه‌ی فرزندان در دانمارک: ثبت‌نام، زبان و انتخاب مدرسه',
    angle:
      'For a founding family the schooling question arrives before the business does. Explain how a child is placed in a Danish public school, what the choice between a local school, a private school and an international school actually involves, how Danish language support for newcomer children works, and what a parent should prepare before arrival. Cite the municipality and national sources for rules and fees; do not state tuition figures.',
    whyNow: 'Parents usually learn the school timetable after they have already fixed the moving date around the permit.',
    primaryKeyword: 'مدرسه در دانمارک برای فرزندان مهاجر',
    secondaryKeywords: ['زندگی در دانمارک با خانواده', 'مدرسه بین‌المللی دانمارک', 'مهاجرت خانوادگی به دانمارک'],
    searchQueryEn: 'enrolling immigrant children in school in Denmark public or international',
    mustLink: ['/europe/denmark', '/faq', '/which-path'],
    imageScenes: [
      'An empty primary-school classroom with small wooden chairs and tall windows onto a courtyard, soft overcast light',
      'Bicycles parked in a row outside a low brick school building on a quiet weekday morning',
    ],
    depth: 'standard',
    audience: 'An Iranian founder moving to Denmark with school-age children.',
  },
  {
    slug: 'dutch-language',
    family: 'life-in-destination',
    destination: 'netherlands',
    category: 'European Visas',
    workingTitle: 'برای زندگی و کار در هلند چقدر زبان هلندی لازم است؟',
    angle:
      'English gets a founder through the permit and the first customers in the Netherlands; it does not get them through every appointment, lease or school letter. Separate what is genuinely fine in English (much of the startup scene) from where Dutch starts to matter (municipal services, some customers, the path to longer-term residence), and give a realistic plan for learning it alongside running a company. Any language requirement tied to a residence status must be cited to the authority.',
    whyNow: 'The question founders ask in the first week is whether English is enough; the answer changes by the second year.',
    primaryKeyword: 'زبان هلندی برای مهاجرت',
    secondaryKeywords: ['زندگی در هلند', 'کار در هلند با زبان انگلیسی', 'یادگیری زبان هلندی'],
    searchQueryEn: 'do you need to speak Dutch to live and run a startup in the Netherlands',
    mustLink: ['/europe/netherlands', '/which-path', '/mentorship'],
    imageScenes: [
      'A quiet canal-side street with brick facades and bicycles against railings, cool diffuse light',
      'An empty co-working desk by a large window looking onto a canal, grey sky',
    ],
    depth: 'standard',
    audience: 'A founder weighing the Netherlands who speaks English well and no Dutch.',
  },
  {
    slug: 'tallinn-daily-life',
    family: 'life-in-destination',
    destination: 'estonia',
    category: 'European Visas',
    workingTitle: 'زندگی روزمره‌ی بنیان‌گذار در تالین: مسکن، زمستان و جامعه',
    angle:
      'Estonia sells itself on speed and digital government; living there is a different question. Describe daily life for a founder in Tallinn honestly — finding a flat, the length and darkness of winter, how international the community is, what the startup scene looks like week to week, and what families find hardest. Keep it practical and even-handed, with no claim about costs or rules that is not cited.',
    whyNow: 'Estonia is often chosen as the cheap and fast option by people who have never spent a November there.',
    primaryKeyword: 'زندگی در استونی',
    secondaryKeywords: ['زندگی در تالین', 'مهاجرت به استونی', 'جامعه ایرانی استونی'],
    searchQueryEn: 'what is daily life like in Tallinn for a startup founder',
    mustLink: ['/europe/estonia', '/which-path', '/faq'],
    imageScenes: [
      'A cobbled old-town lane in Tallinn at blue hour with snow along the kerbs and no one about',
      'A modern timber-and-glass office building beside a harbour on a cold clear morning',
    ],
    depth: 'standard',
    audience: 'A founder who has shortlisted Estonia mainly for speed and cost.',
  },
  {
    slug: 'atlantic-canada-first-year',
    family: 'life-in-destination',
    destination: 'canada',
    category: 'Canada PNP',
    workingTitle: 'سال اول زندگی در نیوبرانزویک و نوااسکوشیا',
    angle:
      'The Atlantic provincial routes ask an entrepreneur to live and run a business outside the big cities, and that is a daily-life decision before it is an immigration one. Describe the first year in New Brunswick and Nova Scotia — housing outside Halifax and the larger towns, winter and driving, healthcare registration, schooling, and the size of the local market for a new business. Link to our provincial pages for the programme rules; state no figures that are not cited.',
    whyNow: 'With the federal Start-up Visa paused, more founders are looking at provincial entrepreneur routes that tie them to one province.',
    primaryKeyword: 'زندگی در نیوبرانزویک',
    secondaryKeywords: ['زندگی در نوااسکوشیا', 'مهاجرت به کانادای آتلانتیک', 'کارآفرینی در نیوبرانزویک'],
    searchQueryEn: 'what is the first year like living in New Brunswick or Nova Scotia as an immigrant entrepreneur',
    mustLink: ['/pnp/new-brunswick', '/pnp/nova-scotia', '/pnp'],
    imageScenes: [
      'A small harbour town street of clapboard houses under a pale winter sky, empty and still',
      'A snow-dusted two-lane road through pine forest with a single parked car, cold morning light',
    ],
    depth: 'standard',
    audience: 'A founder considering a provincial entrepreneur stream in Atlantic Canada.',
  },
  {
    slug: 'cofounder-equity',
    family: 'founder-craft',
    destination: 'general',
    category: 'Mentorship & Business Planning',
    workingTitle: 'تقسیم سهام میان هم‌بنیان‌گذاران پیش از هر درخواستی',
    angle:
      'Teams that apply together split equity in a hurry, usually evenly, and fall out over it a year later when one person is doing most of the work. Explain how to agree a split that survives: contribution versus title, vesting and a cliff, what happens when someone leaves, and why the agreement has to be written before any application because several startup routes look at who owns and controls the company. Where a programme sets an ownership rule, cite that authority rather than stating it.',
    whyNow: 'A split agreed casually in Tehran becomes a legal and immigration problem once the company exists abroad.',
    primaryKeyword: 'تقسیم سهام هم‌بنیان‌گذاران',
    secondaryKeywords: ['قرارداد هم‌بنیان‌گذار', 'وستینگ سهام استارتاپ', 'سهام تیم استارتاپ'],
    searchQueryEn: 'how should startup cofounders split equity fairly with vesting',
    mustLink: ['/mentorship', '/europe/denmark', '/europe/netherlands'],
    imageScenes: [
      'A long empty meeting table with three chairs pushed back and a laptop closed at one end, cool daylight',
      'Two glasses of water and a closed laptop on a pale wooden desk by a window, cool daylight',
    ],
    depth: 'standard',
    audience: 'A two- or three-person founding team about to apply for a startup route together.',
  },
  {
    slug: 'pitch-for-evaluators',
    family: 'founder-craft',
    destination: 'general',
    category: 'Mentorship & Business Planning',
    workingTitle: 'ارائه به کمیته‌ی ارزیابی اروپایی: چه چیزی را واقعاً می‌خوانند',
    angle:
      'The body that reviews a startup application is not an investor and does not read a deck like one. Explain what an evaluator for a European startup route is actually checking — innovation, a credible team, a market that makes sense for that country, a plausible plan to grow — and how that differs from a fundraising pitch. Give concrete advice on structure and evidence. Describe each body only as its own published criteria say; do not invent approval rates.',
    whyNow: 'Most refusals we see come from applications written as a fundraising pitch to a reader who is not raising money.',
    primaryKeyword: 'ارائه طرح استارتاپ به کمیته ارزیابی',
    secondaryKeywords: ['پیچ دک برای ویزای کارآفرینی', 'طرح کسب‌وکار برای مهاجرت', 'معیار ارزیابی استارتاپ'],
    searchQueryEn: 'what do startup visa evaluation committees in Europe look for in a pitch',
    mustLink: ['/mentorship', '/europe/netherlands', '/europe/finland'],
    imageScenes: [
      'An empty presentation room with a blank screen and rows of grey chairs, cool fluorescent light',
      'A laptop open on a lectern in an empty auditorium, seen from the back row',
    ],
    depth: 'standard',
    audience: 'A founder preparing the business case for a European startup route.',
  },
  {
    slug: 'validate-before-moving',
    family: 'founder-craft',
    destination: 'general',
    category: 'Mentorship & Business Planning',
    workingTitle: 'اعتبارسنجی ایده‌ی استارتاپ پیش از مهاجرت، نه بعد از آن',
    angle:
      'Founders often plan to validate the idea once they have arrived; by then rent is running and the permit may depend on progress. Lay out how to test demand in the target market from where you are now — customer interviews with people in that country, a landing page and a small paid test, a pilot with one real customer — and how to turn that evidence into a stronger application. Keep it practical and free of invented success rates.',
    whyNow: 'Evidence gathered before the move costs weeks; evidence gathered after it costs the first year.',
    primaryKeyword: 'اعتبارسنجی ایده استارتاپ',
    secondaryKeywords: ['تست بازار پیش از مهاجرت', 'مصاحبه با مشتری', 'MVP برای مهاجرت'],
    searchQueryEn: 'how to validate a startup idea in a foreign market before relocating',
    mustLink: ['/mentorship', '/europe/estonia', '/which-path'],
    imageScenes: [
      'A laptop on a small kitchen table beside a window at dawn, a single lamp off, cool blue light',
      'A quiet shared office with empty desks and one monitor showing a blank dashboard',
    ],
    depth: 'standard',
    audience: 'A founder with an idea but no paying customers yet, considering a move.',
  },
  {
    slug: 'first-hire-denmark',
    family: 'founder-craft',
    destination: 'denmark',
    category: 'Mentorship & Business Planning',
    workingTitle: 'استخدام اولین کارمند در دانمارک برای یک استارتاپ کوچک',
    angle:
      'The first hire changes a Danish startup from a founder project into an employer, with obligations that surprise people arriving from outside Europe. Explain what an employer takes on in Denmark — contracts, collective-agreement norms, holiday and pension expectations, payroll registration — and when a freelancer or an intern is the wiser first step. Cite Danish authorities for every rule; state no salary or tax figure as fact.',
    whyNow: 'Founders on a Danish route are expected to build a real company there, and that means hiring sooner than they plan.',
    primaryKeyword: 'استخدام کارمند در دانمارک',
    secondaryKeywords: ['قرارداد کار دانمارک', 'کارفرما بودن در دانمارک', 'استارتاپ در دانمارک'],
    searchQueryEn: 'what does a startup need to know before hiring its first employee in Denmark',
    mustLink: ['/europe/denmark', '/mentorship', '/faq'],
    imageScenes: [
      'Two empty desks facing each other in a bright Copenhagen studio with a large industrial window',
      'A coat rack by an office door with a single umbrella, overcast light through frosted glass',
    ],
    depth: 'standard',
    audience: 'A founder already in Denmark, or about to be, who needs help to grow.',
  },
  {
    slug: 'founder-tax-netherlands',
    family: 'money-and-tax',
    destination: 'netherlands',
    category: 'European Visas',
    workingTitle: 'مالیات بنیان‌گذار در هلند در سال اول فعالیت',
    angle:
      'A founder in the Netherlands meets the tax office in the first months, not at the end of the year. Explain the shape of it without numbers: registering the business, VAT and when it applies, how paying yourself from the company differs from being self-employed, and why an accountant earns their fee in year one. Cite the Dutch tax authority and the business register for rules; do not state rates or thresholds, and say plainly that this is not tax advice.',
    whyNow: 'The first VAT return arrives long before a new founder has thought about one.',
    primaryKeyword: 'مالیات در هلند برای بنیان‌گذار',
    secondaryKeywords: ['ثبت شرکت در هلند', 'مالیات بر ارزش افزوده هلند', 'حسابداری استارتاپ در هلند'],
    searchQueryEn: 'what taxes does a startup founder deal with in the first year in the Netherlands',
    mustLink: ['/europe/netherlands', '/mentorship', '/faq'],
    imageScenes: [
      'A calculator and a closed laptop on a clean white desk beside a canal window, flat grey daylight',
      'A narrow Amsterdam office stairwell with white walls and a single potted plant',
    ],
    depth: 'standard',
    audience: 'A founder who expects to run a company in the Netherlands and has never filed business taxes there.',
  },
  {
    slug: 'real-cost-estonia',
    pillar: 'business',
    family: 'money-and-tax',
    destination: 'estonia',
    category: 'European Visas',
    workingTitle: 'هزینه‌ی واقعی مسیر استونی برای یک تیم دونفره',
    angle:
      'Estonia is chosen as the low-cost route, and the application is cheap; the move is not free. Build a cost picture for a two-person team as categories rather than invented numbers — state fees, proof of means of support, a first flat, travel, company set-up and accounting, and the months before revenue — and show how to research each figure from the official source. Cite the Estonian authorities for anything stated as a requirement.',
    whyNow: 'A team that budgets only for the application runs out of money in the first quarter.',
    primaryKeyword: 'هزینه مهاجرت به استونی',
    secondaryKeywords: ['تمکن مالی استونی', 'هزینه زندگی در تالین', 'بودجه تیم استارتاپ'],
    searchQueryEn: 'total cost of moving a two person startup team to Estonia',
    mustLink: ['/europe/estonia', '/which-path', '/mentorship'],
    imageScenes: [
      'Two suitcases standing in an empty modern apartment with bare white walls, cool window light',
      'A tram crossing an empty square in Tallinn under a flat grey sky',
    ],
    depth: 'standard',
    audience: 'A two-person team that picked Estonia because it looked cheapest.',
  },
  {
    slug: 'pre-seed-europe',
    family: 'money-and-tax',
    destination: 'general',
    category: 'Mentorship & Business Planning',
    workingTitle: 'جذب سرمایه‌ی اولیه در اروپا برای تیم تازه‌مهاجر',
    angle:
      'A startup permit gets a team into Europe; it does not fund the company. Explain the realistic sources of early money for a newly arrived team — grants and public programmes, angels, accelerators, revenue — what each expects from founders who are new to the country, and how residence status and a short local track record affect those conversations. Name programmes only by linking their official pages; state no grant amounts.',
    whyNow: 'Founders often assume the evaluating body that approved them will also invest; usually it will not.',
    primaryKeyword: 'جذب سرمایه استارتاپ در اروپا',
    secondaryKeywords: ['سرمایه‌گذار فرشته اروپا', 'گرنت استارتاپ اروپا', 'شتاب‌دهنده اروپایی'],
    searchQueryEn: 'how can an immigrant startup team raise pre-seed funding in Europe',
    mustLink: ['/mentorship', '/europe/finland', '/europe/estonia'],
    imageScenes: [
      'An empty glass-walled meeting room in a modern office with a round table and four chairs, cool light',
      'A long corridor of a startup hub with closed glass doors and polished concrete floor',
    ],
    depth: 'standard',
    audience: 'A founding team that has or expects a European startup permit and no investors yet.',
  },
  {
    slug: 'bank-account-after-arrival',
    family: 'iranian-practicalities',
    destination: 'general',
    category: 'Global Talent & Compliance',
    workingTitle: 'افتتاح حساب بانکی با گذرنامه‌ی ایرانی پس از ورود',
    angle:
      'Holding a residence permit does not guarantee a bank will open an account for an Iranian national, and without an account there is no salary, lease or company. Explain why banks apply extra checks, what documents and explanations tend to help, the difference between a personal and a business account, and what to do if a bank declines. Describe bank behaviour as what applicants report, not as rules; we do not advise on sanctions compliance and must say so.',
    whyNow: 'It is the first administrative wall most Iranian founders hit in their first week abroad.',
    primaryKeyword: 'افتتاح حساب بانکی برای ایرانیان در اروپا',
    secondaryKeywords: ['حساب بانکی با پاسپورت ایرانی', 'بانک و تحریم', 'حساب شرکت در اروپا'],
    searchQueryEn: 'opening a bank account in Europe with an Iranian passport after getting a residence permit',
    mustLink: ['/europe/finland', '/faq', '/which-path'],
    imageScenes: [
      'A quiet modern bank branch with an empty waiting bench and a numbered-ticket stand, cool daylight',
      'A bank card terminal on a clean counter beside a glass partition, shallow depth of field',
    ],
    depth: 'standard',
    audience: 'An Iranian founder who has a European permit and is about to open accounts.',
  },
  {
    slug: 'spouse-work-rights',
    family: 'career-and-work',
    destination: 'general',
    category: 'Global Talent & Compliance',
    workingTitle: 'حق کار همسر در مسیرهای کارآفرینی اروپا',
    angle:
      'For many families the deciding question is whether the partner can work. Compare, route by route, what each authority says about a family member\'s right to work under the startup and entrepreneur routes we cover, and what that means for household income in the first year. Every statement of a right must be cited to the authority; where it is conditional or unclear, say so rather than resolving it.',
    whyNow: 'A plan built on two incomes falls apart if only the founder is allowed to earn one.',
    primaryKeyword: 'اجازه کار همسر در اروپا',
    secondaryKeywords: ['کار همسر در دانمارک', 'کار همسر در فنلاند', 'مهاجرت خانوادگی کارآفرینی'],
    searchQueryEn: 'can the spouse of a startup visa holder work in Denmark or Finland',
    mustLink: ['/europe/denmark', '/europe/finland', '/which-path'],
    imageScenes: [
      'Two empty desks in a home office by a window, one laptop open and one closed, cool daylight',
      'An empty commuter train platform in a Nordic city on an overcast morning',
    ],
    depth: 'standard',
    audience: 'A founder planning to move with a partner who will want to work.',
  },
  {
    slug: 'credential-recognition-finland',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'finland',
    category: 'Global Talent & Compliance',
    workingTitle: 'ارزیابی مدرک تحصیلی ایرانی برای کار در فنلاند',
    angle:
      'An engineer or doctor arriving in Finland finds that a degree is recognised differently depending on whether the job is regulated. Explain the difference between regulated and unregulated professions, which body decides recognition, what an Iranian graduate should gather before leaving, and how long the process tends to take according to the official source. Cite the Finnish authority for every step.',
    whyNow: 'Documents that are easy to obtain in Iran can be almost impossible to obtain from abroad once you have left.',
    primaryKeyword: 'ارزیابی مدرک تحصیلی در فنلاند',
    secondaryKeywords: ['کار در فنلاند با مدرک ایرانی', 'مشاغل دارای مجوز فنلاند', 'مهاجرت کاری به فنلاند'],
    searchQueryEn: 'how to get an Iranian degree recognised for work in Finland',
    mustLink: ['/europe/finland', '/faq', '/mentorship'],
    imageScenes: [
      'A university library reading room in Helsinki with long empty tables and green desk lamps switched off',
      'A modern government service hall with empty seating and tall windows, flat winter light',
    ],
    depth: 'standard',
    audience: 'A skilled professional, or the partner of a founder, planning to work in Finland.',
  },
  {
    slug: 'niw-or-job-offer',
    family: 'route-decision',
    destination: 'usa',
    category: 'USA Business & Talent',
    workingTitle: 'EB-2 NIW یا پیشنهاد شغلی: کدام برای متخصص ایرانی؟',
    angle:
      'For a skilled Iranian professional the American question is usually whether to self-petition under the National Interest Waiver or find an employer to sponsor. Compare the two honestly — who controls the case, what evidence each needs, how dependent you are on one employer, and what travel and visa-issuance realities an Iranian national faces. Cite USCIS and the Department of State; state no approval rates or processing times that are not cited.',
    whyNow: 'Many applicants pick NIW because it needs no employer, without weighing what the employer route would have given them.',
    primaryKeyword: 'مقایسه EB-2 NIW و اسپانسر شغلی',
    secondaryKeywords: ['مهاجرت کاری به آمریکا', 'گرین کارت از طریق کارفرما', 'NIW برای ایرانیان'],
    searchQueryEn: 'EB-2 NIW versus employer sponsorship which is better for an Iranian professional',
    mustLink: ['/usa-eb2-niw', '/which-path', '/mentorship'],
    imageScenes: [
      'An empty open-plan tech office at dusk with rows of dark monitors and city towers outside, cool blue light',
      'A glass office lobby with an empty reception desk and a long marble floor',
    ],
    depth: 'standard',
    audience: 'An Iranian engineer or researcher deciding how to approach the United States.',
  },
  {
    slug: 'pnp-without-capital',
    family: 'career-and-work',
    destination: 'canada',
    category: 'Canada PNP',
    workingTitle: 'برنامه‌ی استانی کانادا برای متخصص، وقتی سرمایه ندارید',
    angle:
      'Entrepreneur streams ask for capital most founders do not have; several provincial routes are built for skilled workers instead. Explain how a skilled-worker provincial nomination differs from an entrepreneur stream, why a job offer or a link to the province often matters, and how it interacts with Express Entry. Link our provincial pages and cite each province for its rules; state no draw scores or thresholds.',
    whyNow: 'Founders priced out of entrepreneur streams often do not realise they may qualify on their work experience instead.',
    primaryKeyword: 'برنامه استانی کانادا برای متخصصان',
    secondaryKeywords: ['PNP بدون سرمایه', 'نامزدی استانی کانادا', 'اکسپرس انتری و PNP'],
    searchQueryEn: 'Canadian provincial nominee program for skilled workers without investment',
    mustLink: ['/pnp', '/pnp/new-brunswick', '/which-path'],
    imageScenes: [
      'An empty modern office floor in a mid-size Canadian city with snow visible on the rooftops outside',
      'A quiet industrial workshop with tidy workbenches and tall windows, cool morning light',
    ],
    depth: 'standard',
    audience: 'A skilled professional who cannot meet an entrepreneur stream\'s capital requirement.',
  },
  {
    slug: 'helsinki-ecosystem',
    family: 'ecosystem-and-market',
    destination: 'finland',
    category: 'European Visas',
    workingTitle: 'اکوسیستم استارتاپی هلسینکی و رویدادهایی که ارزش رفتن دارند',
    angle:
      'A founder who arrives in Helsinki without a network loses months. Describe the ecosystem a newcomer can actually plug into — the university-linked communities, the hubs and incubators, the kinds of events worth the time, and the sectors where Finnish startups tend to be strong — and how to use the first ninety days to build relationships. Name organisations only by linking their own pages; make no claims about funding volumes.',
    whyNow: 'The first months are when a founder has the most time and the least network.',
    primaryKeyword: 'اکوسیستم استارتاپی فنلاند',
    secondaryKeywords: ['رویداد استارتاپی هلسینکی', 'شبکه‌سازی در فنلاند', 'استارتاپ در هلسینکی'],
    searchQueryEn: 'Helsinki startup ecosystem for newly arrived founders events and communities',
    mustLink: ['/europe/finland', '/mentorship', '/which-path'],
    imageScenes: [
      'A large empty event hall with stacked chairs and a stage under cool white light',
      'The atrium of a modern innovation hub with open staircases and nobody on them, grey daylight',
    ],
    depth: 'standard',
    audience: 'A founder who has chosen or is weighing Finland and knows nobody there.',
  },
  {
    slug: 'copenhagen-sectors',
    family: 'ecosystem-and-market',
    destination: 'denmark',
    category: 'European Visas',
    workingTitle: 'کپنهاگ برای کدام استارتاپ‌ها جای درستی است؟',
    angle:
      'A startup route assesses whether the business makes sense in Denmark, so the market matters as much as the idea. Discuss the sectors where Denmark has depth — life sciences, green energy and climate technology, design, and others the official sources highlight — what a small, high-trust market means for sales, and when a Danish base serves a Nordic or European plan. Cite Danish public sources for any claim about sector strength.',
    whyNow: 'An idea that would work in a large market can struggle to justify itself in a small one, and evaluators notice.',
    primaryKeyword: 'بازار استارتاپ دانمارک',
    secondaryKeywords: ['استارتاپ در کپنهاگ', 'صنایع قوی دانمارک', 'انتخاب کشور برای استارتاپ'],
    searchQueryEn: 'which startup sectors fit Copenhagen and the Danish market',
    mustLink: ['/europe/denmark', '/mentorship', '/which-path'],
    imageScenes: [
      'A waterfront of modern Copenhagen buildings and wind turbines on the horizon, cool clear morning',
      'An empty laboratory bench with glassware and tall windows onto a harbour, flat daylight',
    ],
    depth: 'standard',
    audience: 'A founder deciding whether their product belongs in Denmark.',
  },
  {
    slug: 'dutch-market-test',
    pillar: 'business',
    family: 'ecosystem-and-market',
    destination: 'netherlands',
    category: 'European Visas',
    workingTitle: 'آزمودن بازار هلند پیش از ثبت درخواست اقامت',
    angle:
      'The Dutch startup route puts a facilitator between the founder and the application, and a facilitator is more convinced by traction than by a plan. Explain how to test the Dutch market from abroad — finding the first customers, working with a facilitator early, using the Netherlands as a gateway to the wider European market — and how that evidence strengthens the case. Describe facilitators only as the authority does.',
    whyNow: 'Founders who approach a facilitator with early Dutch customers have a different conversation from those who arrive with only a deck.',
    primaryKeyword: 'ورود به بازار هلند',
    secondaryKeywords: ['استارتاپ در هلند', 'فسیلیتیتور هلند', 'بازار اروپا از هلند'],
    searchQueryEn: 'how to test the Dutch market before applying for a Netherlands startup residence permit',
    mustLink: ['/europe/netherlands', '/mentorship', '/which-path'],
    imageScenes: [
      'A row of empty market stalls folded away on a Rotterdam square under an overcast sky',
      'A glass-fronted shared office on a Dutch canal with empty desks visible through the window',
    ],
    depth: 'standard',
    audience: 'A founder considering the Netherlands who has no Dutch customers yet.',
  },
  {
    slug: 'australia-invitation',
    family: 'route-mechanics',
    destination: 'australia',
    category: 'Australia Entrepreneurship',
    workingTitle: 'استرالیا برای بنیان‌گذار ایرانی: دعوت‌نامه مهم است، نه درخواست',
    angle:
      'Australia\'s route for exceptional founders and talent is not a startup visa in the European sense: it is assessed on the individual and begins with an expression of interest that has to be invited. Explain what that means in practice — why the invitation, not the application, is the real gate, what kind of record tends to stand out, and why it suits a proven individual more than an early team. Cite the Department of Home Affairs for everything; state no invitation numbers unless they are cited with their period.',
    whyNow: 'Founders read "innovation visa" and assume it works like the European startup routes; it does not.',
    primaryKeyword: 'مهاجرت به استرالیا برای بنیان‌گذاران',
    secondaryKeywords: ['ویزای نوآوری استرالیا', 'ابراز علاقه استرالیا', 'استعداد برتر استرالیا'],
    searchQueryEn: 'Australia national innovation visa for founders how the invitation works',
    mustLink: ['/australia', '/which-path', '/faq'],
    imageScenes: [
      'An empty modern office terrace in Sydney with outdoor chairs and a harbour view under a clear pale sky',
      'A long empty airport arrivals corridor with polished floors and tall windows',
    ],
    depth: 'standard',
    audience: 'An accomplished Iranian founder or researcher looking beyond Europe.',
  },
  {
    slug: 'turkiye-tech-visa-limits',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'turkiye',
    category: 'Global Talent & Compliance',
    workingTitle: 'ویزای فناوری ترکیه: چه چیزی به دست می‌آورید و چه چیزی نه',
    angle:
      'Türkiye is close, familiar and relatively easy for Iranians to reach, which makes its Tech Visa attractive. Explain plainly what it is and is not: a route for a technology startup to operate in Türkiye, not a path towards a European passport, with its own conditions on the company. Say what the official programme describes, flag where published detail is thin, and do not repeat unofficial claims about exemptions from employment rules. Cite the programme\'s own site.',
    whyNow: 'Türkiye is often framed as a stepping stone to Europe, which it is not.',
    primaryKeyword: 'ویزای فناوری ترکیه',
    secondaryKeywords: ['Turkey Tech Visa', 'استارتاپ در ترکیه', 'مهاجرت به ترکیه برای بنیان‌گذار'],
    searchQueryEn: 'Turkey Tech Visa for startups what it offers and its limits',
    mustLink: ['/turkey-tech-visa', '/which-path', '/faq'],
    imageScenes: [
      'A modern technopark campus in Istanbul with glass buildings and empty walkways, soft overcast light',
      'An empty ferry deck on the Bosphorus with rows of benches and a grey sky',
    ],
    depth: 'standard',
    audience: 'An Iranian founder considering Türkiye as a nearby base.',
  },
  {
    slug: 'military-service-exit',
    family: 'iranian-practicalities',
    destination: 'general',
    category: 'Global Talent & Compliance',
    workingTitle: 'کارت پایان خدمت و خروج از کشور برای بنیان‌گذار مرد',
    angle:
      'For a male Iranian founder, military-service status can decide whether he can leave the country and travel back, long before any foreign permit matters. Explain the question as a planning issue — why the status needs sorting before a move is planned, what founders commonly have to resolve, and why a lawyer inside Iran should confirm the current rules. Describe no Iranian regulation as fact without a source, and say plainly that we do not advise on Iranian law.',
    whyNow: 'A permit can be approved for someone who then finds he cannot leave to use it.',
    primaryKeyword: 'کارت پایان خدمت برای مهاجرت',
    secondaryKeywords: ['خروج از کشور مشمولان', 'سربازی و مهاجرت', 'معافیت تحصیلی و مهاجرت'],
    searchQueryEn: 'military service status and leaving Iran for a male startup founder',
    mustLink: ['/faq', '/which-path', '/europe/finland'],
    imageScenes: [
      'An empty airport departure gate with rows of seats facing a runway at dawn, cool light',
      'A quiet government building entrance with closed glass doors and wide stone steps',
    ],
    depth: 'standard',
    audience: 'A male Iranian founder of service age planning a move abroad.',
  },
  // ── Italy, added 2026-09-24 with the guide at /fa/europe/italy ───────────
  // Three topics rather than one, across three families, because a single
  // route-mechanics piece would have the picker treating Italy as one subject
  // and starving it between Denmark and Estonia runs.
  {
    slug: 'italy-five-founder-cap',
    family: 'route-mechanics',
    destination: 'italy',
    category: 'European Visas',
    workingTitle: 'چند نفر می‌توانیم با استارتاپ ویزای ایتالیا اقدام کنیم؟',
    angle:
      'Almost every Persian and English write-up says Italy sets no limit on the number of founders. The official MIMIT guidelines say a maximum of five Certificates of No Impediment per innovative startup, and no more than ten even in exceptional cases. Lead with that correction and cite the guidelines, then explain what a team application actually requires: every member a co-founder with a self-employment relationship and a share of the capital, no passive investors, all files sent at the same time, and anyone joining a project that already holds certificates needing a further EUR 50,000 on top of what the original team declared. Say clearly that the EUR 50,000 is for the whole team and that the guidelines call it purely indicative, so a five-person team showing exactly that figure has a weak file rather than a compliant one.',
    whyNow:
      'A six-person team that reads the wrong figure designs a cap table it then has to unpick, and finds out only when the files are refused.',
    primaryKeyword: 'استارتاپ ویزای ایتالیا',
    secondaryKeywords: ['ویزای استارتاپ ایتالیا', 'تعداد بنیان‌گذار ایتالیا', 'اقدام تیمی ویزای استارتاپ', 'نولا اوستا ایتالیا'],
    searchQueryEn: 'Italia Startup Visa team application maximum founders certificates',
    mustLink: ['/europe/italy', '/which-path', '/mentorship'],
    imageScenes: [
      'Five empty chairs set around a bare meeting table, overhead daylight, no signage legible',
      'A row of five identical steel lockers in a plain corridor, flat daylight',
    ],
    depth: 'standard',
    audience: 'A founding team of four or more planning an Italian application together, who have read that there is no cap.',
  },
  {
    slug: 'italy-vs-estonia-hardware',
    family: 'route-decision',
    destination: 'italy',
    category: 'European Visas',
    workingTitle: 'ایتالیا یا استونی؟ انتخاب بین بازار بزرگ و تصمیم سریع',
    angle:
      'A comparison that turns on what the venture actually needs rather than on which country is nicer. Estonia decides in ten working days, asks no investment and has the lowest means threshold in Europe — but demands an MVP, has a home market of about 1.4 million, and does not accept dual citizenship. Italy asks EUR 50,000 for the team and moves in thirty days, and opens onto the EU second manufacturing economy, which matters when the product is hardware, machinery or anything with a supply chain. Give the reader a rule they can apply: light software and a small budget goes north, anything that has to be built or sourced goes south. Be explicit that Italy naturalisation for a non-EU resident takes ten years, so a reader whose horizon is a passport should look at Denmark instead.',
    whyNow:
      'These two routes are the cheapest and the fastest in Europe respectively, and are constantly compared on price alone, which is the wrong axis.',
    primaryKeyword: 'مقایسه ویزای استارتاپ ایتالیا و استونی',
    secondaryKeywords: ['استارتاپ ویزای ایتالیا', 'استارتاپ ویزای استونی', 'کدام کشور برای استارتاپ ویزا', 'مهاجرت به ایتالیا'],
    searchQueryEn: 'Italy startup visa vs Estonia startup visa comparison founders',
    mustLink: ['/europe/italy', '/europe/estonia', '/which-path'],
    imageScenes: [
      'Two unmarked cardboard shipping boxes of different sizes side by side on a concrete floor',
      'A workbench with hand tools laid out in a row beside a closed laptop, flat window light',
    ],
    depth: 'standard',
    audience: 'A founder choosing between the fastest European assessment and the largest European market, who has not yet worked out which constraint binds.',
  },
  {
    slug: 'italy-certified-incubators',
    family: 'ecosystem-and-market',
    destination: 'italy',
    category: 'European Visas',
    workingTitle: 'انکوباتور تأییدشده در ایتالیا: چطور پیدا و چطور متقاعدش کنیم',
    angle:
      'The incubator route is the one lever an applicant with no prior connection to Italy can actually pull, and the guidelines name the absence of such a connection as a reason to judge a business plan weak. Explain what a certified incubator is in Italian law, where the official current list lives (the dedicated section of the Business Register, downloadable from the visa portal, with the ecosystem map alongside it), and what the undertaking to host does and does not do: it substitutes for the committee assessment of the business model, and the incubator interviews you where the committee never will. Correct the claim in circulation that it removes the funds requirement: it does not, though the value of the incubator in-kind services may count towards the total.',
    whyNow:
      'It is the only part of this route where a founder can improve their odds by doing work, rather than by waiting for a committee.',
    primaryKeyword: 'انکوباتور تأییدشده ایتالیا',
    secondaryKeywords: ['ویزای استارتاپ ایتالیا', 'تعهدنامه انکوباتور', 'اکوسیستم استارتاپی ایتالیا', 'میلان استارتاپ'],
    searchQueryEn: 'Italy certified incubator list undertaking to host startup visa',
    mustLink: ['/europe/italy', '/mentorship', '/which-path'],
    imageScenes: [
      'An empty co-working floor at dusk, long desks and stacked chairs, no signage legible',
      'A closed glass door onto a dark stairwell, reflections of an unlit corridor',
    ],
    depth: 'standard',
    audience: 'An applicant with no existing link to Italy who has been told an incubator will make the file easier and does not know how to approach one.',
  },
  // ── Study, work and life (26 Oct 2026) ──────────────────────────────────
  // Farjad: the blog had become «خیلی استارتاپی». These topics come from
  // Persian Google Autocomplete on 26 Oct 2026 (مهاجرت کاری به کانادا،
  // تحصیل در فنلاند، ویزای کاری هلند، مهاجرت با خانواده …) and are written
  // for the reader the pillar names, never for a founder. Most link to
  // /which-path because the Persian site has no work, study or family guide
  // pages yet; the writer adds earlier articles from the inventory.
  {
    slug: 'study-finland-english',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'finland',
    category: 'Study Abroad',
    workingTitle: 'تحصیل در فنلاند به زبان انگلیسی: پذیرش، شهریه و اقامت',
    angle:
      'Walk an Iranian applicant through studying in Finland in English: how admission works through the joint application rounds, which degrees charge tuition for non-EU students and how scholarships offset it, and what the student residence permit asks for. Every rule, fee and funds requirement is cited to Migri or Study in Finland; say plainly that figures change each academic year.',
    whyNow: 'تحصیل در فنلاند is one of the most searched Persian study queries, and most answers online mix up tuition, scholarships and the permit.',
    primaryKeyword: 'تحصیل در فنلاند',
    secondaryKeywords: ['تحصیل در فنلاند به زبان انگلیسی', 'هزینه تحصیل در فنلاند', 'مهاجرت تحصیلی به فنلاند'],
    searchQueryEn: 'study in Finland in English international students admission tuition residence permit',
    mustLink: ['/which-path'],
    imageScenes: [
      'A long university library reading room with empty wooden desks and tall windows onto snow',
      'A bicycle parked beside a red-brick campus building in pale winter light',
    ],
    depth: 'standard',
    audience: 'A student in Iran, or a parent planning for one, comparing Finland with other European study options.',
  },
  {
    slug: 'study-netherlands',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'netherlands',
    category: 'Study Abroad',
    workingTitle: 'تحصیل در هلند: از انتخاب رشته تا اجازه‌ی اقامت تحصیلی',
    angle:
      'Explain the order of steps for studying in the Netherlands: research university or university of applied sciences, application deadlines, how the institution applies for the residence permit on the student\'s behalf through the IND, and the funds the IND expects. Cite IND and Study in NL for every requirement and amount.',
    whyNow: 'Persian searches for تحصیل در هلند are frequent, and the step people miss is that the university, not the student, files the permit.',
    primaryKeyword: 'تحصیل در هلند',
    secondaryKeywords: ['تحصیل در هلند کارشناسی ارشد', 'هزینه تحصیل در هلند', 'مهاجرت تحصیلی به هلند'],
    searchQueryEn: 'study in the Netherlands international students residence permit IND university applies',
    mustLink: ['/which-path'],
    imageScenes: [
      'Rows of bicycles outside a modern glass faculty building on a grey morning',
      'An empty lecture hall with tiered seats and a blank projection screen',
    ],
    depth: 'standard',
    audience: 'A bachelor\'s graduate in Iran weighing a master\'s degree in the Netherlands.',
  },
  {
    slug: 'study-italy-english',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'italy',
    category: 'Study Abroad',
    workingTitle: 'تحصیل در ایتالیا به زبان انگلیسی: پذیرش، ویزا و بورسیه',
    angle:
      'Lay out how an Iranian student reaches an English-taught degree in Italy: pre-enrolment through the Universitaly portal, the study visa from the consulate, and the regional scholarships that depend on family income. Cite Universitaly and the relevant regional body for every rule; do not state scholarship amounts without a source.',
    whyNow: 'تحصیل در ایتالیا and بورسیه استانی ایتالیا are both live Persian searches, usually answered by agencies selling the service.',
    primaryKeyword: 'تحصیل در ایتالیا',
    secondaryKeywords: ['ویزای تحصیلی ایتالیا', 'بورسیه استانی ایتالیا', 'مهاجرت تحصیلی به ایتالیا'],
    searchQueryEn: 'study in Italy English taught degree Universitaly pre-enrolment regional scholarship',
    mustLink: ['/which-path'],
    imageScenes: [
      'An arcaded university courtyard in Bologna in late afternoon, stone columns and empty benches',
      'A desk by a window with a closed laptop and a cup of espresso, shutters half open',
    ],
    depth: 'standard',
    audience: 'A student in Iran attracted by lower tuition in Italy who does not know where the process starts.',
  },
  {
    slug: 'study-canada-admission-permit',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'canada',
    category: 'Study Abroad',
    workingTitle: 'پذیرش تحصیلی کانادا و مجوز تحصیل: ترتیب درست کارها',
    angle:
      'Put the Canadian study route in order: choosing a designated learning institution, the letter of acceptance, the provincial attestation letter, then the study permit and proof of funds. Explain why the order matters since the study-permit cap, citing IRCC for each requirement and amount.',
    whyNow: 'Since the cap, an admission letter alone no longer gets a study permit, and Persian searches still treat پذیرش as the finish line.',
    primaryKeyword: 'پذیرش تحصیلی کانادا',
    secondaryKeywords: ['ویزای تحصیلی کانادا', 'شرایط پذیرش تحصیلی کانادا'],
    searchQueryEn: 'Canada study permit after letter of acceptance provincial attestation letter proof of funds',
    mustLink: ['/which-path', '/pnp'],
    imageScenes: [
      'A quiet campus walkway lined with maples in autumn, leaves on the path',
      'An empty study carrel with a desk lamp switched on in a dark library',
    ],
    depth: 'standard',
    audience: 'A student who has, or is about to get, a Canadian admission and needs to know what comes next.',
  },
  {
    slug: 'study-to-pr-canada',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'canada',
    category: 'Study Abroad',
    workingTitle: 'از تحصیل تا اقامت دائم کانادا: PGWP و برنامه‌های استانی',
    angle:
      'Explain the route from a Canadian degree to permanent residence: who qualifies for a post-graduation work permit, how Canadian work experience counts in Express Entry, and which provincial graduate streams exist. Every eligibility rule is cited to IRCC or the province; say which programmes have changed recently and to check before relying on them.',
    whyNow: 'Most Persian study-in-Canada searches are really about staying afterwards, and PGWP eligibility changed in 2024.',
    primaryKeyword: 'مهاجرت تحصیلی به کانادا',
    secondaryKeywords: ['PGWP', 'اقامت بعد از تحصیل در کانادا', 'کار بعد از تحصیل در کانادا'],
    searchQueryEn: 'Canada post graduation work permit eligibility Express Entry provincial graduate stream',
    mustLink: ['/pnp', '/which-path'],
    imageScenes: [
      'A graduation gown hanging on a door in a small rented room, morning light',
      'A city bus stop in Halifax at dawn with an empty bench and wet pavement',
    ],
    depth: 'standard',
    audience: 'A student choosing Canada mainly because of what the degree leads to afterwards.',
  },
  {
    slug: 'study-australia-visa',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'australia',
    category: 'Study Abroad',
    workingTitle: 'ویزای تحصیلی استرالیا: شرایط، هزینه و کار حین تحصیل',
    angle:
      'Explain the Australian student visa (subclass 500) for an Iranian applicant: the Genuine Student requirement, English and financial evidence, health cover, and the work-hour limit while studying. Cite Home Affairs for every condition and amount; note that the rules were tightened recently.',
    whyNow: 'ویزای تحصیلی استرالیا is a steady Persian search, and the Genuine Student test is what refuses most weak files.',
    primaryKeyword: 'ویزای تحصیلی استرالیا',
    secondaryKeywords: ['مهاجرت تحصیلی به استرالیا', 'کار دانشجویی در استرالیا'],
    searchQueryEn: 'Australia student visa subclass 500 genuine student requirement work hours',
    mustLink: ['/which-path'],
    imageScenes: [
      'A sunlit university lawn in Melbourne with empty benches under eucalyptus trees',
      'A backpack resting on a chair beside a window overlooking a tram line',
    ],
    depth: 'standard',
    audience: 'A student in Iran choosing between Australia and Canada for a master\'s degree.',
  },
  {
    slug: 'work-canada-express-entry',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'canada',
    category: 'Work & Skilled Immigration',
    workingTitle: 'مهاجرت کاری به کانادا: اکسپرس انتری از پروفایل تا دعوت‌نامه',
    angle:
      'Take a skilled worker through Express Entry in order: language tests, educational credential assessment, the profile, how the CRS score is built, category-based draws, and what happens after an invitation. Cite IRCC for every rule; point to the site\'s CRS calculator rather than quoting cut-off scores.',
    whyNow: 'مهاجرت کاری به کانادا is among the largest Persian immigration searches, and most readers start without knowing what a profile is.',
    primaryKeyword: 'مهاجرت کاری به کانادا',
    secondaryKeywords: ['اکسپرس انتری کانادا', 'شرایط مهاجرت کاری کانادا', 'اکسپرس انتری چیست'],
    searchQueryEn: 'Canada Express Entry step by step skilled worker profile CRS invitation',
    mustLink: ['/pnp', '/which-path'],
    imageScenes: [
      'A tidy home office desk at night with a desk lamp and a glass of water',
      'A snow-covered residential street in Toronto at dusk, porch lights on',
    ],
    depth: 'deep',
    audience: 'A university-educated professional in Iran with a few years of experience who wants to move to Canada through work.',
  },
  {
    slug: 'work-netherlands-hsm',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'netherlands',
    category: 'Work & Skilled Immigration',
    workingTitle: 'ویزای کاری هلند برای متخصصان: کارفرمای مجاز و حداقل حقوق',
    angle:
      'Explain the Dutch highly skilled migrant route: why the employer must be an IND-recognised sponsor, how the salary threshold works by age, what the employer files and what the employee brings. Cite the IND for the thresholds and the recognised-sponsor register; never state a salary figure without the source and year.',
    whyNow: 'ویزای کاری هلند and its شرایط are frequent Persian searches, and the recognised-sponsor rule decides which job offers are usable at all.',
    primaryKeyword: 'ویزای کاری هلند',
    secondaryKeywords: ['شرایط ویزای کاری هلند', 'مدارک لازم برای ویزای کاری هلند', 'مهاجرت کاری به هلند'],
    searchQueryEn: 'Netherlands highly skilled migrant visa recognised sponsor salary threshold IND',
    mustLink: ['/which-path'],
    imageScenes: [
      'An open-plan office floor in Amsterdam before work hours, empty desks and plants',
      'A canal-side street at morning with bicycles locked to railings',
    ],
    depth: 'standard',
    audience: 'A software or engineering professional in Iran applying to Dutch employers.',
  },
  {
    slug: 'work-finland-permit',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'finland',
    category: 'Work & Skilled Immigration',
    workingTitle: 'ویزای کاری فنلاند: شرایط، مدارک و زمان رسیدگی',
    angle:
      'Explain the Finnish residence permit for an employed person and the specialist permit: the job offer and salary condition, the employer\'s part, documents, and the fast-track that applies to specialists. Cite Migri for every condition, fee and processing time; say that times vary and link the official estimate.',
    whyNow: 'ویزای کاری فنلاند and its شرایط are among the top Persian work searches, often answered by agencies without sources.',
    primaryKeyword: 'ویزای کاری فنلاند',
    secondaryKeywords: ['شرایط ویزای کاری فنلاند', 'اخذ ویزای کاری فنلاند'],
    searchQueryEn: 'Finland work residence permit specialist fast track Migri requirements processing time',
    mustLink: ['/which-path'],
    imageScenes: [
      'A wooden workbench in a bright Helsinki co-working space with no one at it',
      'A tram stop in Helsinki under light snow at early morning',
    ],
    depth: 'standard',
    audience: 'A skilled professional in Iran with a Finnish job offer, or close to one.',
  },
  {
    slug: 'work-uk-skilled-worker',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'general',
    category: 'Work & Skilled Immigration',
    workingTitle: 'ویزای کاری انگلیس برای ایرانیان: اسپانسر، شغل و حقوق',
    angle:
      'Explain the UK Skilled Worker visa for an Iranian applicant: the licensed sponsor, the certificate of sponsorship, eligible occupations and the salary rules, English, and where Iranians submit biometrics. Cite GOV.UK for every condition and threshold, with the date it applies from.',
    whyNow: 'ویزای کاری انگلیس برای ایرانیان is a direct Persian search, and the salary thresholds changed in 2024.',
    primaryKeyword: 'ویزای کاری انگلیس',
    secondaryKeywords: ['ویزای کاری انگلیس برای ایرانیان', 'شرایط ویزای کاری انگلیس'],
    searchQueryEn: 'UK Skilled Worker visa Iranian applicant sponsor licence salary threshold',
    mustLink: ['/which-path'],
    imageScenes: [
      'A red-brick terraced street in Manchester after rain, empty pavement',
      'A coat and umbrella on a hook beside a front door with frosted glass',
    ],
    depth: 'standard',
    audience: 'An Iranian professional considering a UK job offer.',
  },
  {
    slug: 'work-australia-skilled',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'australia',
    category: 'Work & Skilled Immigration',
    workingTitle: 'ویزای کار استرالیا برای ایرانیان: امتیازبندی و فهرست مشاغل',
    angle:
      'Explain Australia\'s skilled visas for an Iranian applicant: skills assessment, the occupation lists, the points test and expression of interest, and the difference between independent and state-nominated visas. Cite Home Affairs for the points table and lists; never quote an invitation score without its round and date.',
    whyNow: 'ویزای کار استرالیا برای ایرانیان and انواع ویزای کار استرالیا are both live searches with thin, unsourced answers.',
    primaryKeyword: 'ویزای کار استرالیا',
    secondaryKeywords: ['ویزای کار استرالیا برای ایرانیان', 'انواع ویزای کار استرالیا', 'مهاجرت کاری به استرالیا'],
    searchQueryEn: 'Australia skilled independent visa 189 190 points test occupation list skills assessment',
    mustLink: ['/which-path'],
    imageScenes: [
      'An empty site office on a construction project at sunrise, hard hats on a shelf',
      'A quiet suburban street in Perth with jacaranda trees in bloom',
    ],
    depth: 'standard',
    audience: 'An Iranian engineer, nurse or tradesperson checking whether their occupation has a route to Australia.',
  },
  {
    slug: 'credential-assessment-canada',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'canada',
    category: 'Work & Skilled Immigration',
    workingTitle: 'ارزیابی مدرک تحصیلی برای کانادا: WES و انتخاب سازمان',
    angle:
      'Explain the educational credential assessment for Express Entry: which organisations IRCC designates, how Iranian universities send transcripts, how long it takes, and what the result means for points. Cite IRCC for the designated list and the assessing body for its own procedure; no fee without its source.',
    whyNow: 'ارزیابی مدرک تحصیلی wes is a frequent Persian search and the step where Iranian files lose the most time.',
    primaryKeyword: 'ارزیابی مدرک تحصیلی برای کانادا',
    secondaryKeywords: ['ارزیابی مدرک تحصیلی wes', 'ارزشیابی مدرک تحصیلی'],
    searchQueryEn: 'educational credential assessment Canada WES Iranian university transcripts',
    mustLink: ['/which-path', '/pnp'],
    imageScenes: [
      'A sealed padded envelope on a wooden counter beside a small parcel scale',
      'An empty corridor of a university administration building with closed doors',
    ],
    depth: 'standard',
    audience: 'A graduate in Iran starting an Express Entry file who has heard of WES and nothing else.',
  },
  {
    slug: 'family-move-canada',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'canada',
    category: 'Life & Family Abroad',
    workingTitle: 'مهاجرت با خانواده به کانادا: همسر، فرزندان و ترتیب کارها',
    angle:
      'Explain how a spouse and children come along on the main Canadian routes: who is included in the application, open work permits for spouses, study permits and school for children, and medical exams. Cite IRCC for each rule and note where they changed recently; write for the parent planning the whole household\'s move.',
    whyNow: 'مهاجرت با خانواده به کانادا is one of the most searched Persian family queries, and the spouse work-permit rules changed in 2025.',
    primaryKeyword: 'مهاجرت با خانواده به کانادا',
    secondaryKeywords: ['مهاجرت با خانواده', 'شرایط مهاجرت با خانواده'],
    searchQueryEn: 'immigrate to Canada with family spouse open work permit children study permit',
    mustLink: ['/which-path', '/pnp'],
    imageScenes: [
      'Two suitcases and a child\'s backpack by the door of an empty apartment',
      'A kitchen table set for four in morning light, window onto a snowy yard',
    ],
    depth: 'standard',
    audience: 'A parent in Iran planning to move with a spouse and children and unsure who can work or study on arrival.',
  },
  {
    slug: 'canada-tax-first-year',
    pillar: 'life',
    family: 'money-and-tax',
    destination: 'canada',
    category: 'Life & Family Abroad',
    workingTitle: 'مالیات در کانادا برای تازه‌واردها: سال اول چه باید کرد',
    angle:
      'Explain a newcomer\'s first Canadian tax year: residency for tax purposes, the first return, benefits that require filing (such as the Canada Child Benefit), and reporting foreign assets. Cite the Canada Revenue Agency for every rule and threshold; say we are not tax advisers and point to CRA guidance for newcomers.',
    whyNow: 'مالیات در کانادا and مالیات در کانادا چگونه است are large Persian searches, and missing the first return delays benefits families rely on.',
    primaryKeyword: 'مالیات در کانادا',
    secondaryKeywords: ['مالیات حقوق در کانادا', 'مالیات در کانادا چگونه است'],
    searchQueryEn: 'newcomers to Canada first tax return residency Canada Child Benefit CRA',
    mustLink: ['/which-path'],
    imageScenes: [
      'A calculator and a closed folder on a kitchen table beside a mug, evening lamp light',
      'A row of mailboxes in an apartment lobby, doors shut',
    ],
    depth: 'standard',
    audience: 'A family in its first year in Canada that has never filed a Canadian return.',
  },
  {
    slug: 'finnish-language',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'finland',
    category: 'Life & Family Abroad',
    workingTitle: 'زبان فنلاندی برای زندگی و کار: چقدر لازم است؟',
    angle:
      'Answer honestly how far English goes in Finland: in tech jobs, in daily life, for children at school, and where Finnish becomes necessary, including for permanent residence and citizenship. Cite official sources for any language requirement; describe free and municipal courses without inventing names or prices.',
    whyNow: 'زبان فنلاندی and زبان فنلاندی سخت است are frequent Persian searches from people deciding whether Finland is realistic for them.',
    primaryKeyword: 'زبان فنلاندی',
    secondaryKeywords: ['آموزش زبان فنلاندی', 'زبان فنلاندی سخت است'],
    searchQueryEn: 'how much Finnish do you need to live and work in Finland',
    mustLink: ['/which-path'],
    imageScenes: [
      'A small community library table with two empty chairs and a window onto birch trees',
      'A snowy Helsinki courtyard with a children\'s sled leaning on a wall',
    ],
    depth: 'standard',
    audience: 'A professional or family considering Finland who speaks English but no Finnish.',
  },
  {
    slug: 'cost-of-living-turkey',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'turkiye',
    category: 'Life & Family Abroad',
    workingTitle: 'هزینه‌ی زندگی در ترکیه برای خانواده‌ی مهاجر',
    angle:
      'Explain what a family\'s budget in Türkiye is made of: rent in Istanbul against smaller cities, residence permit and health insurance costs, schooling, and how inflation makes any fixed figure age quickly. Cite official sources for permit and insurance rules; give no price without a dated source and tell the reader to check current listings.',
    whyNow: 'هزینه زندگی در ترکیه and اجاره خانه در استانبول are among the most searched Persian cost-of-living queries.',
    primaryKeyword: 'هزینه زندگی در ترکیه',
    secondaryKeywords: ['اجاره خانه در استانبول', 'زندگی در ترکیه با خانواده'],
    searchQueryEn: 'cost of living in Turkey for a family rent Istanbul residence permit health insurance',
    mustLink: ['/which-path'],
    imageScenes: [
      'A residential street in Kadıköy at early evening with balconies and hanging plants',
      'A neighbourhood market stall stacked with tomatoes and peppers, nobody in frame',
    ],
    depth: 'standard',
    audience: 'An Iranian family considering Türkiye as a first or intermediate move.',
  },
  {
    slug: 'health-insurance-canada-newcomers',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'canada',
    category: 'Life & Family Abroad',
    workingTitle: 'بیمه‌ی درمانی تازه‌واردها در کانادا: ماه‌های اول',
    angle:
      'Explain how public health coverage works for newcomers to Canada: which provinces have a waiting period, how to apply for the provincial card, what private cover is for in the gap, and what is not covered. Cite each province\'s health ministry for its rule; do not generalise one province to all.',
    whyNow: 'Health insurance for new immigrants is a top newcomer search in English and Persian, and the waiting-period rules differ by province.',
    primaryKeyword: 'بیمه درمانی در کانادا',
    secondaryKeywords: ['بیمه درمانی تازه‌واردها در کانادا', 'بیمه درمانی برای مهاجران'],
    searchQueryEn: 'health insurance for new immigrants Canada provincial waiting period',
    mustLink: ['/which-path', '/pnp'],
    imageScenes: [
      'An empty clinic waiting room with rows of chairs and a closed reception window',
      'A first-aid kit and a thermometer on a bathroom shelf, soft morning light',
    ],
    depth: 'standard',
    audience: 'A newly landed family in Canada, or one about to land, worried about the first months without cover.',
  },

  // ------------------------------------------------------------------------
  // 36 topics approved by Farjad on 15 Dec 2026, after the backlog ran dry
  // (8–15 Dec the planner was inventing near-repeats). Nine per pillar,
  // each checked with sameSubject against every published Persian title, the
  // held drafts and the topics above. No company prices, no "applying from
  // Canada" section; every figure must come from the authority that sets it.
  // ------------------------------------------------------------------------

  // --- life ---------------------------------------------------------------
  {
    slug: 'driving-licence-canada',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'canada',
    category: 'Life & Family Abroad',
    workingTitle: 'گواهینامه‌ی رانندگی ایرانی در کانادا: تعویض یا آزمون دوباره',
    angle:
      'Explain that licensing is provincial: whether an Iranian licence can be exchanged, which tests must be retaken, how driving experience is proven and how long a newcomer may drive on a foreign licence all differ by province. Cover the large provinces one by one, each cited to its own licensing authority, and never generalise one province to the rest.',
    whyNow: 'تعویض گواهینامه در کانادا is a constant newcomer search, and the answer people repeat is usually one province\'s rule.',
    primaryKeyword: 'گواهینامه رانندگی در کانادا',
    secondaryKeywords: ['تعویض گواهینامه ایرانی در کانادا', 'آزمون رانندگی کانادا', 'سابقه رانندگی برای کانادا'],
    searchQueryEn: 'exchange foreign driver licence Canada province Ontario British Columbia Alberta experience',
    mustLink: ['/which-path'],
    imageScenes: [
      'An empty suburban road after rain with a single parked hatchback, grey morning light',
      'A car key beside a set of house keys on a bare kitchen counter, soft window light',
    ],
    depth: 'standard',
    audience: 'A newcomer to Canada, or a family about to land, who drove for years in Iran and wants to know what carries over.',
  },
  {
    slug: 'school-daycare-finland',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'finland',
    category: 'Life & Family Abroad',
    workingTitle: 'ثبت‌نام فرزند در مدرسه و مهدکودک فنلاند: زمان‌بندی، زبان و مدارک',
    angle:
      'Walk a parent through early childhood education and basic education in Finland: who applies to the municipality and when, which language options exist (Finnish, Swedish, English-language places), what preparatory education is for a child who speaks neither national language, and which documents are asked for. Cite the municipality and the national education agency for each rule; say where the answer differs between cities.',
    whyNow: 'مدرسه در فنلاند and مهدکودک فنلاند are what families search once a Finnish permit looks likely.',
    primaryKeyword: 'ثبت نام مدرسه در فنلاند',
    secondaryKeywords: ['مهدکودک در فنلاند', 'مدرسه انگلیسی زبان هلسینکی', 'آموزش آمادگی فنلاند'],
    searchQueryEn: 'Finland early childhood education application municipality preparatory education immigrant children',
    mustLink: ['/europe/finland'],
    imageScenes: [
      'A row of small coat hooks with children\'s boots beneath in a bright school corridor',
      'A snowy schoolyard with an empty wooden play structure under pale winter light',
    ],
    depth: 'standard',
    audience: 'A parent moving to Finland with a child under twelve who needs to know what to arrange before and after arrival.',
  },
  {
    slug: 'health-insurance-netherlands',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'netherlands',
    category: 'Life & Family Abroad',
    workingTitle: 'بیمه‌ی درمانی اجباری هلند برای تازه‌واردها: چه کسی و از چه زمانی',
    angle:
      'Explain the Dutch basic health insurance obligation: who must take it out and by when after registering, what the basic package covers, what the own-risk deductible is, how the healthcare allowance works, and how students and residents differ. Every figure — deductible, allowance thresholds, deadlines — comes from the Dutch government or the tax office and is dated.',
    whyNow: 'بیمه درمانی هلند is one of the first practical questions after a Dutch permit, and the penalty for missing the deadline surprises people.',
    primaryKeyword: 'بیمه درمانی هلند',
    secondaryKeywords: ['بیمه پایه هلند', 'یارانه بیمه درمانی هلند', 'eigen risico'],
    searchQueryEn: 'Netherlands mandatory basic health insurance newcomers deadline own risk healthcare allowance',
    mustLink: ['/europe/netherlands'],
    imageScenes: [
      'A quiet Dutch pharmacy counter with neat shelves and nobody in frame, cool daylight',
      'A bicycle leaning on a canal railing outside a brick clinic doorway, overcast light',
    ],
    depth: 'standard',
    audience: 'Someone who has just registered at a Dutch municipality and does not yet know what health cover is compulsory.',
  },
  {
    slug: 'medicare-australia',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'australia',
    category: 'Life & Family Abroad',
    workingTitle: 'مدیکر استرالیا برای مهاجران: چه کسی واجد شرایط است',
    angle:
      'Explain who can enrol in Medicare — permanent residents, some provisional visa holders, people from reciprocal-agreement countries — and who cannot, then what a newcomer without Medicare does: the private health cover condition on many temporary visas, and what overseas visitor or student cover is for. Cite Services Australia and Home Affairs for each eligibility rule.',
    whyNow: 'مدیکر استرالیا is a frequent search from people on temporary visas who assumed they were covered.',
    primaryKeyword: 'مدیکر استرالیا',
    secondaryKeywords: ['بیمه درمانی در استرالیا', 'بیمه دانشجویی استرالیا', 'شرایط مدیکر'],
    searchQueryEn: 'Medicare eligibility migrants Australia temporary visa health insurance condition 8501',
    mustLink: ['/australia'],
    imageScenes: [
      'A sunlit medical centre waiting area with empty chairs and a potted eucalyptus',
      'A wall-mounted first-aid cabinet on pale tiles, bright clean light',
    ],
    depth: 'standard',
    audience: 'A skilled worker, student or family on an Australian visa who needs to know whether public healthcare applies to them yet.',
  },
  {
    slug: 'estonia-residence-registration',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'estonia',
    category: 'Life & Family Abroad',
    workingTitle: 'ثبت محل سکونت و کارت شناسایی در استونی: اولین کارهای اداری',
    angle:
      'Lay out the first administrative steps after arriving in Estonia: registering a place of residence with the local government, the residence permit card and ID-card, the personal identification code, and what each unlocks (health insurance, banking, digital services). Cite the Police and Border Guard Board and the local government for each step, and give deadlines only where they publish one.',
    whyNow: 'ثبت اقامت در استونی is the practical question that follows every Estonian permit, and the order of steps matters.',
    primaryKeyword: 'ثبت محل سکونت در استونی',
    secondaryKeywords: ['کارت اقامت استونی', 'کد شناسایی استونی', 'کارهای اداری بعد از ورود به استونی'],
    searchQueryEn: 'Estonia register place of residence newcomer ID card personal identification code steps',
    mustLink: ['/europe/estonia'],
    imageScenes: [
      'A medieval Tallinn lane with pastel facades and wet cobbles, early morning, empty',
      'A plain municipal service counter with a ticket dispenser and empty seats, even light',
    ],
    depth: 'standard',
    audience: 'Someone who has just arrived in Estonia on a permit and needs to know what to register, where and in what order.',
  },
  {
    slug: 'denmark-cpr-mitid',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'denmark',
    category: 'Life & Family Abroad',
    workingTitle: 'شماره‌ی CPR و MitID در دانمارک: ترتیب کارهای اداری ماه اول',
    angle:
      'Explain the Danish first-month sequence: residence permit, CPR registration at the municipality or International Citizen Service, the yellow health card and choice of GP, MitID, NemKonto and digital post. Show which step blocks which, cite lifeindenmark.dk or the municipality for each requirement, and say what to do while the CPR number is pending.',
    whyNow: 'شماره CPR دانمارک is searched by everyone who arrives, because without it nothing else in Denmark works.',
    primaryKeyword: 'شماره CPR دانمارک',
    secondaryKeywords: ['MitID دانمارک', 'کارت زرد دانمارک', 'NemKonto'],
    searchQueryEn: 'Denmark CPR number registration newcomer MitID health card NemKonto order of steps',
    mustLink: ['/europe/denmark'],
    imageScenes: [
      'A bright Copenhagen apartment entrance hall with bicycles and a row of mailboxes',
      'A closed laptop on a pale wooden desk by a window with rain outside',
    ],
    depth: 'standard',
    audience: 'A worker, founder or family member who has just arrived in Denmark and cannot open a bank account or see a doctor yet.',
  },
  {
    slug: 'turkiye-residence-renewal',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'turkiye',
    category: 'Life & Family Abroad',
    workingTitle: 'تمدید اقامت کوتاه‌مدت در ترکیه: نوبت آنلاین، بیمه و قرارداد اجاره',
    angle:
      'Walk through renewing a short-term residence permit in Türkiye: when to apply before expiry, the online application and appointment, the health insurance and address registration it depends on, and the documents typically requested. Cite the Presidency of Migration Management for every rule and say plainly that practice varies by province office.',
    whyNow: 'تمدید اقامت ترکیه is one of the most searched Persian queries about Türkiye, and the rules have tightened in recent years.',
    primaryKeyword: 'تمدید اقامت ترکیه',
    secondaryKeywords: ['اقامت کوتاه مدت ترکیه', 'نوبت اداره مهاجرت ترکیه', 'بیمه برای اقامت ترکیه'],
    searchQueryEn: 'Turkey short-term residence permit renewal requirements online application health insurance address',
    mustLink: ['/turkey-tech-visa'],
    imageScenes: [
      'A residential street in Ankara with apartment blocks and balconies in soft afternoon light',
      'An empty café table by a window onto a quiet Ankara street, cool afternoon light',
    ],
    depth: 'standard',
    audience: 'An Iranian living in Türkiye on a short-term permit whose renewal is due in the next few months.',
  },
  {
    slug: 'credit-history-canada',
    pillar: 'life',
    family: 'money-and-tax',
    destination: 'canada',
    category: 'Life & Family Abroad',
    workingTitle: 'سابقه‌ی اعتباری در کانادا از صفر: کارت اعتباری، اجاره و اشتباه‌ها',
    angle:
      'Explain how a newcomer builds a Canadian credit history: what a credit report and score are, secured cards and newcomer banking packages, why rental applications ask for it, and the common mistakes (high utilisation, missed minimums, too many applications). Cite the Financial Consumer Agency of Canada for how credit reports work; name no bank product and quote no rate.',
    whyNow: 'سابقه اعتباری در کانادا is a top newcomer search because it decides renting, phone contracts and car loans in the first year.',
    primaryKeyword: 'سابقه اعتباری در کانادا',
    secondaryKeywords: ['کردیت اسکور کانادا', 'کارت اعتباری تازه‌واردها', 'اجاره خانه بدون سابقه اعتباری'],
    searchQueryEn: 'build credit history newcomer Canada credit report score secured card FCAC',
    mustLink: ['/which-path'],
    imageScenes: [
      'A blank plastic card and a set of apartment keys on a white table, soft side light',
      'An empty apartment living room with boxes stacked by the window, late afternoon',
    ],
    depth: 'standard',
    audience: 'A newcomer to Canada in the first months who has been refused a rental or a phone plan for having no credit file.',
  },
  {
    slug: 'italy-codice-fiscale-health',
    pillar: 'life',
    family: 'life-in-destination',
    destination: 'italy',
    category: 'Life & Family Abroad',
    workingTitle: 'کد مالیاتی و ثبت‌نام در خدمات درمانی ایتالیا: کارهای هفته‌ی اول',
    angle:
      'Explain the first-week steps in Italy: the codice fiscale from the Agenzia delle Entrate, the permesso di soggiorno application, enrolment in the national health service (SSN) and choosing a family doctor, and residence registration at the comune. Show which depends on which and cite the Italian authority for each; where regions differ, say so.',
    whyNow: 'کد فیسکاله and بیمه درمانی ایتالیا are the first practical searches for students and workers arriving in Italy.',
    primaryKeyword: 'کد فیسکاله ایتالیا',
    secondaryKeywords: ['ثبت نام در SSN ایتالیا', 'پرمسو دی سوجورنو', 'پزشک خانواده در ایتالیا'],
    searchQueryEn: 'Italy codice fiscale newcomer SSN health service registration permesso di soggiorno steps',
    mustLink: ['/europe/italy'],
    imageScenes: [
      'A sunlit Italian piazza with closed shutters and an empty bench, early morning',
      'A stamped folder and a fountain pen on a marble counter, nothing legible',
    ],
    depth: 'standard',
    audience: 'A student, worker or family member who has just arrived in Italy and needs the paperwork in the right order.',
  },

  // --- work ---------------------------------------------------------------
  {
    slug: 'canadian-resume',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'canada',
    category: 'Work & Skilled Immigration',
    workingTitle: 'رزومه به سبک کانادایی برای متخصص ایرانی: ساختار و آنچه نباید بیاید',
    angle:
      'Show how a Canadian resume differs from an Iranian CV: length, no photo, date of birth or marital status, achievement-led bullets, Canadian equivalents for job titles, how to present education and gaps, and a short cover letter. Use the federal Job Bank guidance as the cited source; everything else is practical advice and is labelled as such.',
    whyNow: 'رزومه کانادایی is one of the most searched Persian work queries, and Iranian-format CVs are a common reason for silence from employers.',
    primaryKeyword: 'رزومه کانادایی',
    secondaryKeywords: ['نوشتن رزومه برای کانادا', 'کاور لتر کانادا', 'رزومه بدون عکس'],
    searchQueryEn: 'Canadian resume format newcomers Job Bank guide cover letter',
    mustLink: ['/which-path'],
    imageScenes: [
      'A single printed page and a closed laptop on a clean desk, nothing legible, morning light',
      'An empty office meeting room with a glass wall and two chairs, cool daylight',
    ],
    depth: 'standard',
    audience: 'An Iranian professional applying for jobs in Canada, from inside or outside the country, whose applications get no reply.',
  },
  {
    slug: 'finland-jobs-without-finnish',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'finland',
    category: 'Work & Skilled Immigration',
    workingTitle: 'کار در فنلاند بدون زبان فنلاندی: کدام صنایع و کدام کانال‌ها',
    angle:
      'Be honest about the Finnish job market for English speakers: which sectors hire in English (software, games, research, some engineering), which public channels exist (Work in Finland, the public employment service), and where Finnish becomes a hard requirement. Cite Work in Finland and the employment service; no salary figures without a dated official source.',
    whyNow: 'کار در فنلاند بدون زبان is a frequent Persian search from people weighing Finland against other routes.',
    primaryKeyword: 'کار در فنلاند بدون زبان فنلاندی',
    secondaryKeywords: ['پیدا کردن کار در فنلاند', 'Work in Finland', 'مشاغل انگلیسی زبان فنلاند'],
    searchQueryEn: 'jobs in Finland without Finnish language English-speaking sectors Work in Finland',
    mustLink: ['/europe/finland'],
    imageScenes: [
      'A modern Helsinki office atrium with birch-wood panels and empty desks, soft light',
      'A tram stop in light snow with nobody waiting, blue winter dusk',
    ],
    depth: 'standard',
    audience: 'An English-speaking Iranian professional deciding whether Finland is a realistic place to look for work.',
  },
  {
    slug: 'netherlands-30-percent-ruling',
    pillar: 'work',
    family: 'money-and-tax',
    destination: 'netherlands',
    category: 'Work & Skilled Immigration',
    workingTitle: 'سیاست ۳۰ درصد هلند برای نیروی متخصص: شرایط و آنچه تغییر کرده',
    angle:
      'Explain the Dutch 30% ruling for incoming employees: who qualifies (recruited from abroad, salary threshold, distance rule), how it is applied for through the employer, how long it lasts and what has changed in its percentage and duration. Every threshold and date comes from the Belastingdienst and is dated; do not do tax planning for the reader.',
    whyNow: 'قانون ۳۰ درصد هلند is searched by everyone comparing a Dutch job offer with one elsewhere, and the rules have changed.',
    primaryKeyword: 'قانون ۳۰ درصد هلند',
    secondaryKeywords: ['30% ruling هلند', 'مالیات نیروی متخصص هلند', 'حقوق خالص در هلند'],
    searchQueryEn: 'Netherlands 30% ruling conditions salary threshold changes Belastingdienst',
    mustLink: ['/europe/netherlands'],
    imageScenes: [
      'A row of tall Amsterdam canal houses reflected in still water, overcast morning',
      'A calculator and a closed laptop on a desk by a large window, soft light',
    ],
    depth: 'standard',
    audience: 'A skilled worker with a Dutch job offer trying to understand what they will actually take home.',
  },
  {
    slug: 'denmark-positive-list',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'denmark',
    category: 'Work & Skilled Immigration',
    workingTitle: 'فهرست مشاغل کمبود نیرو در دانمارک و اقامت کاری از طریق آن',
    angle:
      'Explain Denmark\'s Positive Lists for people with a higher education and for skilled work: what being on the list means, the job offer and pay conditions, the authorisation some professions need, and how the list is updated. Cite nyidanmark.dk (SIRI) for every condition; do not reproduce the list itself, link to it.',
    whyNow: 'لیست مشاغل مورد نیاز دانمارک is searched by professionals looking for a work route that does not need a founder plan.',
    primaryKeyword: 'لیست مشاغل مورد نیاز دانمارک',
    secondaryKeywords: ['Positive List دانمارک', 'ویزای کاری دانمارک', 'اقامت کاری دانمارک'],
    searchQueryEn: 'Denmark Positive List higher education skilled work residence permit conditions SIRI',
    mustLink: ['/europe/denmark'],
    imageScenes: [
      'A Copenhagen harbour office building with large windows at dawn, calm water',
      'An empty workshop bench with neatly hung tools, cool daylight',
    ],
    depth: 'standard',
    audience: 'An Iranian professional checking whether their occupation gives them a Danish work route.',
  },
  {
    slug: 'australia-skills-assessment',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'australia',
    category: 'Work & Skilled Immigration',
    workingTitle: 'ارزیابی مهارت در استرالیا: کدام سازمان، چه مدارکی، چه مدت',
    angle:
      'Explain the skills assessment that most Australian skilled visas require: how an occupation maps to its assessing authority (Engineers Australia, ACS, VETASSESS and others), what evidence of qualifications and employment they ask for, and how an assessment\'s validity interacts with an invitation. Cite Home Affairs and each assessing authority; give no fee or timeline unless that authority publishes it.',
    whyNow: 'ارزیابی مدرک استرالیا is the first concrete step for any skilled applicant and the one most often done in the wrong order.',
    primaryKeyword: 'ارزیابی مهارت استرالیا',
    secondaryKeywords: ['اسسمنت استرالیا', 'Engineers Australia', 'VETASSESS', 'ACS'],
    searchQueryEn: 'Australia skills assessment assessing authority occupation list Engineers Australia ACS VETASSESS',
    mustLink: ['/australia'],
    imageScenes: [
      'A drafting compass and a steel ruler on a timber desk in bright southern light',
      'An empty engineering drafting table by a window overlooking low hills',
    ],
    depth: 'standard',
    audience: 'An Iranian engineer, IT specialist or tradesperson preparing for an Australian skilled visa.',
  },
  {
    slug: 'usa-o1-vs-niw',
    pillar: 'work',
    family: 'route-decision',
    destination: 'usa',
    category: 'USA Business & Talent',
    workingTitle: 'ویزای O-1 برای متخصصان: معیارها و تفاوت آن با EB-2 NIW',
    angle:
      'Compare the O-1A (temporary, employer or agent petition, extraordinary ability criteria) with the EB-2 NIW (permanent, self-petition, national interest test) for a scientist, engineer or professional. Cite USCIS for every criterion; say plainly that neither is a guarantee and that evidence quality decides both.',
    whyNow: 'O-1 یا NIW is a frequent Persian question from researchers and engineers who qualify for one and not obviously the other.',
    primaryKeyword: 'ویزای O-1 آمریکا',
    secondaryKeywords: ['O-1A یا NIW', 'ویزای استعداد برتر آمریکا', 'EB-2 NIW'],
    searchQueryEn: 'O-1A extraordinary ability criteria vs EB-2 national interest waiver USCIS comparison',
    mustLink: ['/usa/o-1a', '/usa-eb2-niw'],
    imageScenes: [
      'A university laboratory bench with glassware and no one present, clean white light',
      'A quiet library reading room with empty chairs in soft afternoon light',
    ],
    depth: 'standard',
    audience: 'An Iranian researcher or senior engineer deciding which US route their record actually supports.',
  },
  {
    slug: 'canada-lmia-work-permit',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'canada',
    category: 'Work & Skilled Immigration',
    workingTitle: 'مجوز کار بسته به کارفرما در کانادا و LMIA: کارفرما چه باید بکند',
    angle:
      'Explain an employer-specific work permit in Canada: what an LMIA is and who applies for it, which jobs are LMIA-exempt, what the worker\'s side of the application is, and the warning signs of someone selling an LMIA. Cite IRCC and ESDC for each rule; state plainly that charging a worker for an LMIA is prohibited where that is the official rule.',
    whyNow: 'LMIA کانادا is heavily searched in Persian and is surrounded by paid offers that the rules forbid.',
    primaryKeyword: 'LMIA کانادا',
    secondaryKeywords: ['مجوز کار کانادا با کارفرما', 'ویزای کاری کانادا', 'کلاهبرداری LMIA'],
    searchQueryEn: 'Canada employer-specific work permit LMIA process exemptions worker fees prohibited',
    mustLink: ['/which-path'],
    imageScenes: [
      'A warehouse loading bay at dawn with stacked pallets and no one in frame',
      'A hard hat and work gloves on a steel workbench, cool overhead light',
    ],
    depth: 'standard',
    audience: 'A skilled worker who has been offered a Canadian job, or a job-plus-LMIA package, and wants to know what is real.',
  },
  {
    slug: 'estonia-d-visa-work',
    pillar: 'work',
    family: 'career-and-work',
    destination: 'estonia',
    category: 'Work & Skilled Immigration',
    workingTitle: 'کار در استونی با ویزای D: پیشنهاد شغلی، حداقل حقوق و ثبت قرارداد',
    angle:
      'Explain working in Estonia on a long-stay D visa or a temporary residence permit for employment: the employer\'s registration of short-term employment, the salary threshold, the quota and its exemptions, and when a residence permit is the better route. Cite the Police and Border Guard Board and the Unemployment Insurance Fund for every rule.',
    whyNow: 'ویزای کاری استونی is a common search from IT workers, and the short-term employment rules are poorly understood.',
    primaryKeyword: 'ویزای کاری استونی',
    secondaryKeywords: ['ویزای D استونی', 'ثبت اشتغال کوتاه مدت استونی', 'اقامت کاری استونی'],
    searchQueryEn: 'Estonia D visa work short-term employment registration salary threshold residence permit employment',
    mustLink: ['/europe/estonia'],
    imageScenes: [
      'A converted brick factory office in Tallinn with empty desks and tall windows',
      'A thermos and a closed laptop on a windowsill overlooking a snowy courtyard',
    ],
    depth: 'standard',
    audience: 'An Iranian IT professional with an Estonian job offer deciding which permit to apply for.',
  },
  {
    slug: 'iranian-work-records-translation',
    pillar: 'work',
    family: 'iranian-practicalities',
    destination: 'general',
    category: 'Work & Skilled Immigration',
    workingTitle: 'ترجمه و تأیید سوابق کاری ایرانی: نامه‌ی سابقه، بیمه و فیش حقوقی',
    angle:
      'Explain how to evidence Iranian work experience for skilled-work and assessment applications: what an employer reference letter must contain, why social-security (تأمین اجتماعی) records and payslips back it up, certified translation, and what to do when an employer has closed. Tie each requirement to the authority that asks for it (IRCC, Australian assessing bodies, European migration offices) and cite it; Iranian-side procedure is described as such.',
    whyNow: 'نامه سابقه کار برای مهاجرت is one of the commonest Persian searches, and weak work evidence sinks otherwise strong files.',
    primaryKeyword: 'نامه سابقه کار برای مهاجرت',
    secondaryKeywords: ['سابقه بیمه تأمین اجتماعی', 'ترجمه رسمی فیش حقوقی', 'رفرنس لتر'],
    searchQueryEn: 'employment reference letter requirements skilled immigration work experience evidence translation',
    mustLink: ['/which-path'],
    imageScenes: [
      'A brass embossing seal on a bare wooden counter, cool even light',
      'An office filing cabinet drawer half open with tabbed folders, cool light',
    ],
    depth: 'standard',
    audience: 'An Iranian professional preparing a skilled-work or assessment file who is unsure how to prove years of experience.',
  },

  // --- study --------------------------------------------------------------
  {
    slug: 'canada-pal-letter',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'canada',
    category: 'Study Abroad',
    workingTitle: 'تأییدیه‌ی استانی (PAL) برای تحصیل در کانادا: چه کسی لازم دارد',
    angle:
      'Explain the provincial attestation letter: which study permit applicants need one and who is exempt, who issues it (the school, under the province\'s allocation), how it relates to the letter of acceptance, and what happens without it. Cite IRCC and the province for each rule; give no cap figures without the dated official source.',
    whyNow: 'PAL کانادا is a new requirement that still confuses applicants and is searched heavily every intake.',
    primaryKeyword: 'PAL کانادا',
    secondaryKeywords: ['تأییدیه استانی کانادا', 'نامه پذیرش کانادا', 'ویزای تحصیلی کانادا'],
    searchQueryEn: 'provincial attestation letter PAL study permit Canada who needs exemptions',
    mustLink: ['/which-path'],
    imageScenes: [
      'A university quad in autumn with fallen maple leaves and empty benches',
      'A dormitory desk with a closed laptop and a desk lamp, cool evening light',
    ],
    depth: 'standard',
    audience: 'An Iranian student with a Canadian offer, or about to apply, who has been told they need a PAL.',
  },
  {
    slug: 'finland-scholarships',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'finland',
    category: 'Study Abroad',
    workingTitle: 'بورسیه‌های دانشگاه‌های فنلاند برای دانشجوی غیراروپایی: شرایط و مهلت',
    angle:
      'Explain how tuition and scholarships work in Finland for non-EU students: which programmes charge fees, how university scholarships (fee waivers, partial waivers, conditions for keeping them) are awarded, and the national Finland Scholarship. Cite Study in Finland and each university\'s own page; quote no fee or scholarship amount without its source and year.',
    whyNow: 'بورسیه فنلاند is one of the most searched study queries in Persian each application season.',
    primaryKeyword: 'بورسیه فنلاند',
    secondaryKeywords: ['شهریه دانشگاه فنلاند', 'Finland Scholarship', 'تحصیل رایگان فنلاند'],
    searchQueryEn: 'Finland university scholarships non-EU students tuition fee waiver Finland Scholarship',
    mustLink: ['/europe/finland'],
    imageScenes: [
      'A modern Finnish university library with long wooden tables and nobody present',
      'A frosted campus path lined with birch trees under low winter sun',
    ],
    depth: 'standard',
    audience: 'An Iranian applicant for a Finnish master\'s programme who cannot pay full tuition.',
  },
  {
    slug: 'netherlands-student-work',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'netherlands',
    category: 'Study Abroad',
    workingTitle: 'کار دانشجویی در هلند: سقف ساعت، مجوز کار و بیمه',
    angle:
      'Explain the rules for non-EU students working in the Netherlands: the weekly hour limit or seasonal full-time option, the employer\'s work permit (TWV) obligation, the health insurance consequence of taking a job, and what a student may not do. Cite IND and UWV for each rule and date it.',
    whyNow: 'کار دانشجویی در هلند is a frequent search from students budgeting their first year.',
    primaryKeyword: 'کار دانشجویی در هلند',
    secondaryKeywords: ['ساعت کار دانشجو در هلند', 'TWV هلند', 'بیمه دانشجو هلند'],
    searchQueryEn: 'Netherlands non-EU student work hours limit TWV work permit health insurance',
    mustLink: ['/europe/netherlands'],
    imageScenes: [
      'A row of bicycles parked outside a Dutch university building in soft rain',
      'An empty café counter with stacked cups early in the morning, warm light',
    ],
    depth: 'standard',
    audience: 'A non-EU student in, or heading to, the Netherlands who needs income during their studies.',
  },
  {
    slug: 'italy-dsu-scholarship',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'italy',
    category: 'Study Abroad',
    workingTitle: 'بورسیه‌ی DSU ایتالیا: مدارک درآمد خانواده‌ی ایرانی و ترجمه‌ی آن',
    angle:
      'Explain the regional right-to-study (DSU) scholarship in Italy for international students: who administers it in each region, the ISEE parificato based on family income and assets abroad, which Iranian documents are needed and how they are translated and legalised, and the deadlines. Cite the regional agency and the university; quote thresholds only with their source and year.',
    whyNow: 'بورسیه DSU is one of the most searched Persian study topics, and the family-income paperwork is where applications fail.',
    primaryKeyword: 'بورسیه DSU ایتالیا',
    secondaryKeywords: ['ISEE parificato', 'بورسیه ایتالیا برای ایرانیان', 'مدارک بورسیه ایتالیا'],
    searchQueryEn: 'Italy DSU regional scholarship international students ISEE parificato documents translation legalisation',
    mustLink: ['/europe/italy'],
    imageScenes: [
      'An Italian university courtyard with arched colonnades and empty benches at noon',
      'An empty reading desk under a tall arched window in an Italian library, cool light',
    ],
    depth: 'standard',
    audience: 'An Iranian student admitted to an Italian university whose family needs to document its income for a scholarship.',
  },
  {
    slug: 'australia-study-work-485',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'australia',
    category: 'Study Abroad',
    workingTitle: 'کار حین تحصیل در استرالیا و ویزای فارغ‌التحصیلی ۴۸۵',
    angle:
      'Explain work rights on an Australian student visa (the fortnightly limit, what counts) and the Temporary Graduate visa (subclass 485): its streams, the eligibility requirements, how long it lasts and what it leads to. Cite Home Affairs for every condition; the limits and durations have changed recently, so date them.',
    whyNow: 'ویزای ۴۸۵ استرالیا is searched by every student planning to stay after graduation, and the rules changed recently.',
    primaryKeyword: 'ویزای ۴۸۵ استرالیا',
    secondaryKeywords: ['کار دانشجویی استرالیا', 'Temporary Graduate visa', 'اقامت بعد از تحصیل استرالیا'],
    searchQueryEn: 'Australia student visa work hours limit Temporary Graduate visa 485 streams eligibility',
    mustLink: ['/australia'],
    imageScenes: [
      'A sunlit Australian campus lawn with jacaranda trees and empty benches',
      'A barista station with clean cups lined up before opening, warm morning light',
    ],
    depth: 'standard',
    audience: 'An Iranian student in Australia, or about to go, planning work during and after the degree.',
  },
  {
    slug: 'usa-f1-student-visa',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'usa',
    category: 'Study Abroad',
    workingTitle: 'ویزای دانشجویی F-1 آمریکا: فرم I-20، مصاحبه و دلایل رایج رد',
    angle:
      'Walk through the F-1 route: the I-20 from the school, the SEVIS fee, the DS-160 and the consular interview, and the common refusal grounds (intent to return, funding evidence). Cite the State Department and Study in the States; say plainly what is specific for Iranian applicants only where an official source says it, including administrative processing and any current travel restrictions.',
    whyNow: 'ویزای F1 is one of the most searched Persian study queries, and Iranian applicants face extra steps that guides skip.',
    primaryKeyword: 'ویزای F1 آمریکا',
    secondaryKeywords: ['فرم I-20', 'مصاحبه ویزای دانشجویی آمریکا', 'ریجکتی ویزای F1'],
    searchQueryEn: 'F-1 student visa I-20 SEVIS fee DS-160 interview refusal 214(b) administrative processing',
    mustLink: ['/usa'],
    imageScenes: [
      'A brick American campus building with white columns under a clear autumn sky',
      'An empty consular waiting room with rows of chairs, cool even light',
    ],
    depth: 'standard',
    audience: 'An Iranian student with a US admission preparing the visa stage.',
  },
  {
    slug: 'denmark-free-tuition',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'denmark',
    category: 'Study Abroad',
    workingTitle: 'تحصیل رایگان در دانمارک برای چه کسانی است و بقیه چقدر می‌پردازند',
    angle:
      'Explain who studies free in Denmark (EU/EEA and some permit holders) and who pays tuition, the government scholarships some universities award to non-EU students, the residence permit for study and its funds requirement, and work rights while studying. Cite Study in Denmark, the universities and SIRI; quote no fee without its source.',
    whyNow: 'تحصیل رایگان در دانمارک is a common Persian search, and most answers forget that it does not apply to non-EU students.',
    primaryKeyword: 'تحصیل رایگان در دانمارک',
    secondaryKeywords: ['شهریه دانشگاه دانمارک', 'بورسیه دانمارک', 'ویزای تحصیلی دانمارک'],
    searchQueryEn: 'Denmark tuition fees non-EU students free education who qualifies government scholarship study permit',
    mustLink: ['/europe/denmark'],
    imageScenes: [
      'A Danish university reading room with long tables and pendant lamps, empty',
      'Bicycles lined up outside a red-brick campus building on a grey morning',
    ],
    depth: 'standard',
    audience: 'An Iranian student comparing European master\'s programmes on cost.',
  },
  {
    slug: 'turkiye-burslari',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'turkiye',
    category: 'Study Abroad',
    workingTitle: 'تحصیل در ترکیه با بورسیه‌ی دولتی Türkiye Bursları: مراحل و زمان‌بندی',
    angle:
      'Explain the Türkiye Scholarships programme: what it covers, who can apply at which level, the online application window, the selection stages and the Turkish language year. Cite turkiyeburslari.gov.tr for every rule and date; say plainly that the window and criteria are set each year.',
    whyNow: 'بورسیه ترکیه is a top Persian study search, and the application window is short.',
    primaryKeyword: 'بورسیه ترکیه',
    secondaryKeywords: ['Türkiye Bursları', 'بورسیه دولتی ترکیه', 'تحصیل رایگان در ترکیه'],
    searchQueryEn: 'Türkiye Burslari scholarship application period eligibility stages Turkish language year',
    mustLink: ['/which-path'],
    imageScenes: [
      'A wide university staircase in Istanbul with afternoon light and nobody on it',
      'A Bosphorus ferry deck with empty benches under a hazy sky',
    ],
    depth: 'standard',
    audience: 'An Iranian school-leaver or graduate looking for a fully funded study option nearby.',
  },
  {
    slug: 'estonia-stay-after-graduation',
    pillar: 'study',
    family: 'study-and-graduates',
    destination: 'estonia',
    category: 'Study Abroad',
    workingTitle: 'ماندن در استونی پس از فارغ‌التحصیلی: جست‌وجوی کار و تبدیل اقامت',
    angle:
      'Explain what a graduate of an Estonian university can do next: the period to stay and look for work, switching to a residence permit for employment or enterprise, and what the salary condition is. Cite the Police and Border Guard Board and Study in Estonia for every rule.',
    whyNow: 'ماندن در استونی بعد از تحصیل is the question students ask before choosing Estonia.',
    primaryKeyword: 'اقامت استونی بعد از تحصیل',
    secondaryKeywords: ['کار در استونی بعد از فارغ التحصیلی', 'تحصیل در استونی', 'تبدیل اقامت تحصیلی استونی'],
    searchQueryEn: 'Estonia graduate stay to seek employment residence permit after studies switch to work',
    mustLink: ['/europe/estonia'],
    imageScenes: [
      'A Tartu university hall with tall windows and empty seats in winter light',
      'A quiet riverside path in Tartu under bare trees, early morning mist',
    ],
    depth: 'standard',
    audience: 'An Iranian student considering Estonia who wants to know whether a degree there leads to staying.',
  },

  // --- business -----------------------------------------------------------
  {
    slug: 'nova-scotia-entrepreneur',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'canada',
    category: 'Canada PNP',
    workingTitle: 'برنامه‌ی کارآفرینی نوااسکوشیا: قرارداد عملکرد و شرایط اقامت دائم',
    angle:
      'Explain the Nova Scotia entrepreneur stream end to end: the expression of interest, the business performance agreement, the temporary work permit, the operating period before nomination and the conditions for permanent residence. Cite the Nova Scotia Office of Immigration for every figure and condition; give no company price.',
    whyNow: 'Atlantic entrepreneur streams are what Persian founders ask about now that the federal start-up route is closed.',
    primaryKeyword: 'کارآفرینی نوااسکوشیا',
    secondaryKeywords: ['PNP نوااسکوشیا', 'قرارداد عملکرد کسب‌وکار', 'اقامت دائم کارآفرین کانادا'],
    searchQueryEn: 'Nova Scotia entrepreneur stream business performance agreement requirements nomination',
    mustLink: ['/pnp/nova-scotia', '/pnp'],
    imageScenes: [
      'A Halifax waterfront at dawn with wooden piers and calm grey water',
      'A small empty shopfront with a clean window on a quiet Atlantic town street',
    ],
    depth: 'standard',
    audience: 'An Iranian business owner weighing an Atlantic Canada entrepreneur stream.',
  },
  {
    slug: 'new-brunswick-entrepreneur',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'canada',
    category: 'Canada PNP',
    workingTitle: 'استریم کارآفرینی نیوبرانزویک: سفر اکتشافی، طرح کسب‌وکار و سپرده',
    angle:
      'Explain the New Brunswick business immigration stream: the exploratory visit, the expression of interest and invitation, the business plan, the deposit and how it is returned, and the path to nomination. Cite the New Brunswick government for every figure; give no company price.',
    whyNow: 'New Brunswick is one of the few provinces still inviting entrepreneurs, and Persian readers ask how its steps fit together.',
    primaryKeyword: 'کارآفرینی نیوبرانزویک',
    secondaryKeywords: ['PNP نیوبرانزویک', 'سفر اکتشافی نیوبرانزویک', 'سپرده کارآفرینی کانادا'],
    searchQueryEn: 'New Brunswick entrepreneurial stream exploratory visit business plan deposit nomination',
    mustLink: ['/pnp/new-brunswick', '/pnp'],
    imageScenes: [
      'A covered wooden bridge over a slow river in autumn, misty morning',
      'An empty small-town main street with brick storefronts under soft overcast light',
    ],
    depth: 'standard',
    audience: 'A business owner considering New Brunswick who wants the steps in order before committing to a visit.',
  },
  {
    slug: 'pei-entrepreneur',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'canada',
    category: 'Canada PNP',
    workingTitle: 'برنامه‌ی کارآفرینی پرنس ادوارد آیلند: امتیازبندی و دعوت‌نامه',
    angle:
      'Explain the Prince Edward Island work permit stream for entrepreneurs: the expression of interest and its points, how invitations are issued and how rarely, the performance agreement and the conditions for nomination. Cite the PEI Office of Immigration for every figure and invitation date; say plainly when the province has issued no entrepreneur invitations.',
    whyNow: 'PEI is often sold to Persian readers as an easy route, while its own invitation record says otherwise.',
    primaryKeyword: 'کارآفرینی پرنس ادوارد آیلند',
    secondaryKeywords: ['PNP جزیره پرنس ادوارد', 'دعوت‌نامه کارآفرینی PEI', 'امتیاز EOI'],
    searchQueryEn: 'Prince Edward Island work permit stream entrepreneur expression of interest points invitations',
    mustLink: ['/pnp/pei', '/pnp'],
    imageScenes: [
      'Red sandstone cliffs and a lighthouse on a calm grey morning, no one on the shore',
      'A quiet farm road between green fields under a wide sky',
    ],
    depth: 'standard',
    audience: 'A business owner who has been told PEI is straightforward and wants to check that against the province\'s own record.',
  },
  {
    slug: 'manitoba-entrepreneur',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'canada',
    category: 'Canada PNP',
    workingTitle: 'مسیر کارآفرین منیتوبا: سفر اکتشافی و توافق‌نامه‌ی کسب‌وکار',
    angle:
      'Explain the Manitoba Business Investor Stream entrepreneur pathway: the exploratory visit, the expression of interest and ranking, the business performance agreement, the work permit and the conditions for nomination. Cite the Manitoba government for every figure; give no company price.',
    whyNow: 'Manitoba is one of the provincial routes Persian founders compare after the federal start-up visa closed.',
    primaryKeyword: 'کارآفرینی منیتوبا',
    secondaryKeywords: ['PNP منیتوبا', 'Business Investor Stream', 'سفر اکتشافی منیتوبا'],
    searchQueryEn: 'Manitoba Business Investor Stream entrepreneur pathway exploratory visit business performance agreement',
    mustLink: ['/pnp/manitoba', '/pnp'],
    imageScenes: [
      'A wide prairie road under a big sky with a grain elevator in the distance',
      'An empty Winnipeg street of brick warehouses in soft late light',
    ],
    depth: 'standard',
    audience: 'An experienced business owner comparing Canadian provincial entrepreneur streams.',
  },
  {
    slug: 'netherlands-self-employed',
    pillar: 'business',
    family: 'route-decision',
    destination: 'netherlands',
    category: 'European Visas',
    workingTitle: 'ویزای خوداشتغالی هلند: سیستم امتیازی و تفاوت آن با ویزای استارتاپ',
    angle:
      'Explain the Dutch residence permit for self-employment: the points system the RVO uses (personal experience, business plan, added value for the Netherlands), the income test, and how it differs from the start-up permit with a facilitator. Cite IND and RVO for every rule; say when one route suits a founder better and why.',
    whyNow: 'ویزای خوداشتغالی هلند is a frequent Persian search from people whose business is not innovative enough for a start-up permit.',
    primaryKeyword: 'ویزای خوداشتغالی هلند',
    secondaryKeywords: ['اقامت خوداشتغالی هلند', 'سیستم امتیازی RVO', 'استارتاپ ویزای هلند'],
    searchQueryEn: 'Netherlands self-employed residence permit points system RVO vs start-up visa facilitator',
    mustLink: ['/europe/netherlands', '/which-path'],
    imageScenes: [
      'A narrow Dutch shop interior with wooden shelves and a closed till, early morning',
      'A canal-side workspace with a bare desk and a large window, soft grey light',
    ],
    depth: 'standard',
    audience: 'A freelancer or small-business owner deciding between the Dutch self-employed and start-up permits.',
  },
  {
    slug: 'usa-e2-treaty',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'usa',
    category: 'USA Business & Talent',
    workingTitle: 'ویزای E-2 آمریکا: سرمایه‌ی «قابل‌توجه» یعنی چه و کدام کشورها',
    angle:
      'Explain the E-2 treaty investor visa: what a "substantial" investment means, the at-risk and active business rules, the marginality test, and the treaty-country requirement. Say plainly, near the top, that Iran is not an E-2 treaty country, so an Iranian passport alone does not qualify; explain that eligibility follows the investor\'s nationality, and that a second nationality of a treaty country is the only way the route applies. Cite the State Department treaty list and USCIS; give no investment figure because the regulations set none.',
    whyNow: 'ویزای E-2 is heavily searched in Persian and is often sold to Iranians without saying that Iran is not a treaty country.',
    primaryKeyword: 'ویزای E-2 آمریکا',
    secondaryKeywords: ['کشورهای معاهده E-2', 'ویزای سرمایه‌گذاری آمریکا', 'E-2 برای ایرانیان'],
    searchQueryEn: 'E-2 treaty investor visa substantial investment marginality treaty countries list Iran',
    mustLink: ['/usa/e-2', '/usa-eb2-niw'],
    imageScenes: [
      'An empty small restaurant dining room before opening, chairs on tables, morning light',
      'An empty storefront with bare windows on a quiet American street, overcast light',
    ],
    depth: 'standard',
    audience: 'An Iranian investor, some with a second nationality, who has been offered an E-2 package and needs to know if they can qualify at all.',
  },
  {
    slug: 'estonia-traditional-business',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'estonia',
    category: 'European Visas',
    workingTitle: 'اقامت کارآفرینی استونی برای کسب‌وکار سنتی: سرمایه و طرح تجاری',
    angle:
      'Explain Estonia\'s temporary residence permit for enterprise for a non-startup business: the capital the founder must invest, the business plan and the activity that must already exist, and how it differs from the startup route. Cite the Police and Border Guard Board for every figure and condition.',
    whyNow: 'Founders whose business is not a startup still search for an Estonian route and find only startup material.',
    primaryKeyword: 'اقامت کارآفرینی استونی',
    secondaryKeywords: ['ثبت شرکت در استونی و اقامت', 'سرمایه لازم برای اقامت استونی', 'استارتاپ ویزای استونی'],
    searchQueryEn: 'Estonia temporary residence permit enterprise entrepreneur capital investment business plan requirements',
    mustLink: ['/europe/estonia', '/which-path'],
    imageScenes: [
      'A small Tallinn workshop with a wooden bench and tidy shelves, winter daylight',
      'A frosty harbour warehouse door in Tallinn under pale morning light',
    ],
    depth: 'standard',
    audience: 'A small-business owner with a conventional company who wants an Estonian residence route.',
  },
  {
    slug: 'provable-business-record',
    pillar: 'business',
    family: 'founder-craft',
    destination: 'general',
    category: 'Mentorship & Business Planning',
    workingTitle: 'ساختن سابقه‌ی کسب‌وکار قابل‌اثبات پیش از مهاجرت: صورت‌های مالی و مدارک',
    angle:
      'Explain what "business experience" means to provincial and European evaluators and how a founder builds a record they can prove: ownership share, audited or accountant-prepared statements, tax filings, payroll, and the documents that tie them together. Cite what the named programmes ask for (provincial nominee guides, European migration offices); the rest is practical guidance and labelled as such.',
    whyNow: 'Entrepreneur streams refuse files on unprovable experience more than on weak ideas, and founders learn this too late.',
    primaryKeyword: 'سابقه کسب‌وکار برای مهاجرت',
    secondaryKeywords: ['صورت‌های مالی برای مهاجرت', 'اثبات سابقه مدیریت', 'مدارک شرکت ایرانی'],
    searchQueryEn: 'business experience evidence entrepreneur immigration financial statements ownership proof',
    mustLink: ['/mentorship', '/pnp'],
    imageScenes: [
      'A closed laptop on a tidy desk under a reading lamp, cool evening light',
      'An empty small-company office with a filing shelf and a single window, cool light',
    ],
    depth: 'standard',
    audience: 'A business owner in Iran planning an entrepreneur route in one to three years.',
  },
  {
    slug: 'australia-niv',
    pillar: 'business',
    family: 'route-mechanics',
    destination: 'australia',
    category: 'Australia Entrepreneurship',
    workingTitle: 'ویزای نوآوری ملی استرالیا (NIV): چه کسی دعوت می‌شود و فرم ابراز علاقه',
    angle:
      'Explain the National Innovation visa: the expression of interest, the priority sectors and the invitation model, the nominator, and who it is designed for (researchers, founders, athletes and others with an internationally recognised record). Cite Home Affairs for every criterion; say plainly that it is invitation-only and that interest does not create a right to apply.',
    whyNow: 'The National Innovation visa replaced the old Global Talent route, and Persian readers are asking what it means for them.',
    primaryKeyword: 'ویزای نوآوری ملی استرالیا',
    secondaryKeywords: ['National Innovation visa', 'ویزای استعداد برتر استرالیا', 'فرم ابراز علاقه استرالیا'],
    searchQueryEn: 'Australia National Innovation visa expression of interest priority sectors invitation nominator',
    mustLink: ['/australia', '/which-path'],
    imageScenes: [
      'A modern research building in Melbourne with glass facade and an empty plaza',
      'A clean laboratory bench with instruments under bright even light, nobody present',
    ],
    depth: 'standard',
    audience: 'An Iranian researcher or founder with a strong international record considering Australia.',
  },
];

/** Strip the backlog-only fields so the writer receives a plain Brief. */
export function topicToBrief(topic: FaTopic): Brief {
  const { slug, audience: _audience, ...brief } = topic;
  return { ...brief, topicSlug: slug };
}

/**
 * The next `n` topics that have not been written yet.
 *
 * `writtenSlugs` is the reliable half: the writer records the topic's id on
 * the article, so a rewritten title cannot hide it. The title comparison is
 * the backstop, and covers the articles published before ids were recorded.
 */
/** A topic's pillar: its own when set, read off its title and keyword when not. */
export function topicPillar(t: FaTopic): Pillar {
  return t.pillar ?? classifyPillar(`${t.workingTitle} ${t.primaryKeyword}`);
}

export function pickTopics(n: number, writtenTitles: string[], writtenSlugs: string[] = [], recent: Tagged[] = [], pillar?: Pillar): FaTopic[] {
  const done = writtenTitles.map((t) => t.trim()).filter(Boolean);
  const slugs = new Set(writtenSlugs.filter(Boolean));
  const covered = (t: FaTopic) =>
    slugs.has(t.slug) ||
    done.some((w) => w.includes(t.workingTitle) || t.workingTitle.includes(w) || sameSubject(w, t.workingTitle));

  // Order what is left for variety before taking any of it. Taking the head
  // of the list is how the Persian blog published eleven startup-visa pieces
  // in a row: the list was in that order. The picker now continues from what
  // was actually published and refuses to repeat a family, a destination or
  // a startup-visa headline back to back while anything else is available.
  const open = FA_TOPICS.filter((t) => !covered(t)).map((t) => ({ ...t, startupVisaHeadline: classify(t.workingTitle).startupVisaHeadline }));
  const diverse = pickDiverse(open, recent, open.length);
  // Today's pillar first (lib/autopilot/pillars.ts); the rest stay behind it
  // in variety order, so a pillar with nothing left never empties the day.
  const ordered = pillar ? [...diverse.filter((t) => topicPillar(t) === pillar), ...diverse.filter((t) => topicPillar(t) !== pillar)] : diverse;

  const out: FaTopic[] = [];
  let deepUsed = false;
  for (const { startupVisaHeadline: _s, ...t } of ordered) {
    if (out.length >= n) break;
    // The planner allows at most one deep guide per run; so does the backlog.
    if (t.depth === 'deep') {
      if (deepUsed) continue;
      deepUsed = true;
    }
    out.push(t);
  }
  return out;
}
