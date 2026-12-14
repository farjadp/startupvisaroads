// ============================================================================
// content/fa/silk-road-labels.ts
// Short interface labels the website v2 (C04 Silk Road) programme page
// (template 03) needs and no live content file holds. ONE place, so Farjad
// can approve or change every one of them here.
//
// Status (spec design/silk-road/specs/03-programme-page.md §9):
//   · AWAITING APPROVAL — shipped as written until changed. Each is a label,
//     not a claim: no figure, date, status or promise.
//   · HELD — not rendered until approved (`show: false`).
// Everything else on the programme page is live copy from content/fa/*.ts.
// ============================================================================

export const programmeLabels = {
  /** Hero ghost button → the first steps stop. Stitch «دیدن مراحل». AWAITING APPROVAL. */
  seeSteps: 'دیدن مراحل',

  /** Self-check paper heading (h3 inside the «شرایط» stop). Stitch. AWAITING APPROVAL. */
  paperTitle: 'تیم شما چه چیزهایی آماده کرده؟',
  /**
   * Note under the self-check. Stitch, edited: the live tool gives a verdict,
   * so «امتیازی محاسبه نمی‌کند» would be false. AWAITING APPROVAL.
   */
  paperNote: 'این بخش فقط برای مرور خودتان است و پاسخ‌ها جایی ذخیره یا ارسال نمی‌شوند.',

  /** Manuscript heading (h3 inside the «نقش ما» stop). Stitch. AWAITING APPROVAL. */
  manuscriptTitle: 'خروجی کار با ویزارودز',
  /** Manuscript badge. A positioning claim. HELD (open question 5). */
  manuscriptBadge: { show: false, text: 'پشتیبانی کسب‌وکار (نه مدارک رسمی ویزا)' },

  /** Stamp words when no live label fits (lib/nav.ts uses «متوقف» and «باز نیست»). */
  stamp: {
    paused: 'متوقف',
    closed: 'باز نیست',
    /** Closures that apply to the Iranian passport (Israel, O-1A, E-2): the live status wording. AWAITING APPROVAL. */
    closedPassport: 'برای پاسپورت ایرانی باز نیست',
  },

  /** Sources block: the luggage tag's date stamp prefix (live wording of the hero byline). */
  sourcesStamp: 'آخرین بازبینی',
  /** Hidden suffix of every external source link, for screen readers. */
  newWindow: '(در پنجره‌ی تازه)',
} as const;

/**
 * Templates 02 (country overview) and 04 (specialist guide): interface labels
 * only (specs 02 §9 and 04 §9). AWAITING APPROVAL, each one a label, not a
 * claim. Section titles, figures and every sentence stay live content.
 */
export const specialistLabels = {
  /** Masthead itinerary card (live wording of the guide hero card). */
  itinerary: 'مسیر شما در این صفحه',
  /** Section bar: aria-label, and the contact links at its end (live SectionNav wording). */
  sectionNav: 'بخش‌های این صفحه',
  askTelegram: 'در تلگرام بپرسید',
  whatsapp: 'واتساپ',

  /** Fee estimator (spec 04 §9, Stitch interface labels). */
  fees: {
    controls: 'اعضای پرونده',
    principal: 'متقاضی اصلی',
    principalFixed: '۱ نفر (ثابت)',
    partner: 'همسر یا شریک',
    no: 'خیر',
    yes: 'بله',
    children: 'فرزندان',
    fewer: 'یک فرزند کمتر',
    more: 'یک فرزند بیشتر',
    receipt: 'رسید هزینه‌های دولتی',
    lineChildren: (n: string) => `فرزندان (${n} نفر)`,
    total: 'جمع',
    biometrics: 'بیومتریک',
    totalWithBiometrics: 'جمع با بیومتریک',
    outside: 'بیرون از این رسید',
    readOn: 'نرخ‌های رسمی IRCC، خوانده‌شده در',
    sourceLink: 'فهرست هزینه‌های IRCC',
    stickyTotal: 'جمع',
  },

  /** Settlement-funds band (spec 04 §5.5). */
  funds: {
    select: 'اندازه‌ی خانواده',
    person: (n: string) => `${n} نفر`,
    beyond: (n: string, extra: string) => `${n} نفر (۷ + ${extra} نفر اضافه)`,
    result: 'تمکن لازم',
    tableCaption: 'جدول تمکن مالی IRCC بر اساس اندازه‌ی خانواده، به دلار کانادا',
    colSize: 'اندازه‌ی خانواده',
    colAmount: 'تمکن لازم',
    extraRow: 'هر نفر اضافه پس از هفت نفر',
    updated: 'به‌روزرسانی جدول IRCC:',
  },

  /** Comparison cards (spec 04 §5.7). */
  compare: {
    minimum: 'حداقل سرمایه‌گذاری',
    region: 'سه نوع سازمان تأییدشده',
  },

  /** Next links (spec 04 §6). */
  next: { csv: 'راهنماهای ویزای استارتاپ کانادا', usa: 'راهنماهای آمریکا' },

  /** Country overview (spec 02 §9). */
  country: {
    /** Hero ghost → #routes (replaces the held comparison drawer). */
    seeRoutes: 'مسیرها را ببینید',
    /** Route accordion title on /fa/usa (spec 02 open question 1: Stitch). */
    routesTitle: 'کدام مسیر را می‌خواهید بشناسید؟',
    snapshot: 'خلاصه‌ی مسیر',
    open: 'باز کردن',
    preview: 'پیش‌نمایش',
  },
} as const;

/**
 * Template 01, /fa/destinations (spec 01 §3‌ب, §5, §9). New page, so every
 * string here is new. AWAITING APPROVAL: title, description, h1 and intro
 * are the spec's recommended wording; the rest are interface labels with no
 * figure, date, status or promise. ‹N› is always counted from the atlas.
 */
export const destinationsLabels = {
  title: 'مقصدهای استارتاپ ویزا و مقایسه‌ی کشورها',
  description: (n: string) =>
    `${n} مقصد استارتاپ ویزا و مهاجرت کارآفرینی با نهاد ارزیاب، شرط سرمایه و تمکن مالی هر کدام؛ دو کشور را کنار هم ببینید و به راهنمای کامل بروید.`,
  h1: 'مقصد استارتاپ ویزای خود را انتخاب کنید',
  intro: (n: string) =>
    `${n} مقصدی که ویزارودز برایشان راهنمای فارسی نوشته است. جست‌وجو کنید، منطقه را انتخاب کنید و هر دو کشور را کنار هم ببینید.`,
  crumbHome: 'خانه',
  crumb: 'مقصدها',

  /** Controls (Stitch, «خدمت» → «برنامه»: there is no service data). */
  controls: 'جست‌وجو و فیلتر مقصدها',
  searchLabel: 'جست‌وجوی مقصد',
  searchPlaceholder: 'جست‌وجوی کشور، شهر یا برنامه…',
  searchClear: 'پاک کردن جست‌وجو',
  regionGroup: 'فیلتر بر اساس منطقه',
  regions: { all: 'همه', europe: 'اروپا', americas: 'آمریکای شمالی و جنوبی', other: 'سایر مقصدها' },
  count: (shown: string, total: string) => `نمایش ${shown} از ${total} مقصد`,
  gridHeading: 'همه‌ی مقصدها',
  /** The server-rendered table of every destination (audit 14 Dec, #2). */
  tableHeading: 'جدول مقایسه‌ی مقصدها',
  tableCaption: (n: string) => `${n} مقصد، هر ستون از واقعیت‌های راهنمای همان مقصد؛ «در راهنما» یعنی این مورد در فهرست واقعیت‌های راهنما نیامده است.`,
  tableDestination: 'مقصد',
  tableScroll: 'جدول را افقی بکشید تا همه‌ی ستون‌ها را ببینید.',

  /** Empty state (Stitch). */
  emptyTitle: 'مقصدی با این جست‌وجو پیدا نشد',
  emptyBody: 'عبارت جست‌وجو را تغییر دهید یا فیلتر منطقه را روی همه‌ی مقصدها بگذارید.',
  emptyAction: (n: string) => `نمایش همه‌ی ${n} مقصد`,

  /** Card compare button, three states (spec 01 §5‌د). */
  compareStart: 'مقایسه با مقصد دیگر',
  compareAdd: 'افزودن به مقایسه',
  compareIn: (slot: string) => `در مقایسه · ${slot}`,

  /** Compare panel. */
  panelHeading: 'مقایسه‌ی دو مقصد',
  pickFirst: 'مقصد اول',
  pickSecond: 'مقصد دوم',
  pickSecondEmpty: 'انتخاب مقصد دوم',
  clearSecond: 'پاک کردن مقصد دوم',
  close: 'بستن مقایسه',
  swap: 'جابه‌جا کردن دو مقصد',
  waiting: 'هنوز انتخاب نشده',
  inGuide: 'در راهنما',
  pairAnnounce: (a: string, b: string) => `${a} و ${b} کنار هم`,
  /** Replaces Stitch's three index sources (no indicators ship). */
  sourceNote: 'هر مقدار از راهنمای همان مقصد است؛ منبع‌های رسمی در پایین هر راهنما آمده‌اند.',
  reviewed: 'بازبینی راهنما',
  rows: {
    programme: 'برنامه',
    status: 'وضعیت',
    evaluator: 'نهاد ارزیاب',
    capital: 'سرمایه‌ی الزامی',
    funds: 'تمکن مالی',
    team: 'اندازه‌ی تیم',
    permit: 'مدت مجوز اول',
    pr: 'اقامت دائم',
    language: 'زبان',
    family: 'خانواده',
  },

  /** Links into the page (spec 01 §8‌ج). */
  navAll: 'همه‌ی مقصدها و مقایسه',
  footerAll: 'همه‌ی مقصدها',
  atlasAll: 'همه‌ی مقصدها',
  compareFromGuide: 'مقایسه با مقصد دیگر',
  otherDestinations: 'مقصدهای دیگر را ببینید',
} as const;

/**
 * Template 05, /fa/services and the /fa/mentorship itinerary (spec 05 §1.2,
 * §9). New page, so title, description and h1 are new. AWAITING APPROVAL,
 * every one: labels and headings, no figure, date, status or promise. All
 * sentences on the page are live copy from content/fa/home.ts and
 * content/fa/mentorship.ts (content/fa/services.ts assembles them).
 */
export const servicesLabels = {
  title: 'خدمات و نحوه‌ی همکاری — انتخاب مسیر، بیزینس‌پلن، مدل مالی و تمرین مصاحبه',
  description:
    'سه مرحله‌ی کار با Startup Visa Roads برای تیم‌های استارتاپی: انتخاب مسیر، ساخت بیزینس‌پلن و مدل مالی، و آمادگی برای ارائه و مصاحبه. هر مرحله چه خروجی‌ای دارد و چه کاری با وکیل یا مشاور دارای مجوز است.',
  /** h1; the brand word is drawn in saffron. Stitch. */
  h1: { before: 'چطور با ', brand: 'ویزارودز', after: ' کار می‌کنید؟' },
  /** Breadcrumb, footer and «درباره‌ی ما» menu entry. */
  crumb: 'خدمات و نحوه‌ی همکاری',
  /** Masthead ghost button → #stages. Stitch «دیدن نمونهٔ خروجی‌ها», without «نمونه» (no samples ship). */
  seeStages: 'دیدن خروجی هر مرحله',

  /** Itinerary (SrItinerary). */
  tablist: 'مراحل همکاری با ویزارودز',
  tablistWeeks: 'هفته‌های برنامه',
  prev: 'مرحله‌ی قبل',
  next: 'مرحله‌ی بعد',
  prevWeek: 'هفته‌ی قبل',
  nextWeek: 'هفته‌ی بعد',
  stepper: 'جابه‌جایی بین مراحل',
  announce: (n: string, total: string, label: string) => `مرحله‌ی ${n} از ${total}: ${label}`,
  announceWeek: (n: string, total: string, label: string) => `هفته‌ی ${n} از ${total}: ${label}`,
  rowTeam: 'کار تیم ویزارودز',
  rowOutput: 'خروجی',
  /** The sheet (SrDocSheet): the live phrase of mentorship.hero.sub («یک بسته‌ی پذیرش کامل»). */
  sheetTitle: 'بسته‌ی پذیرش',
  sheetKicker: (n: string, total: string) => `مرحله‌ی ${n} از ${total}`,
  sheetKickerWeek: (n: string, total: string) => `هفته‌ی ${n} از ${total}`,
  sheetBrand: 'Startup Visa Roads',
  /** Stamp on the mentorship sheet (spec 05 §12.4). */
  weekStamp: (n: string) => `هفته‌ی ${n}`,

  /** Responsibility split (SrSplitBand). Stitch heading, column B title edited (spec 05 §9). */
  splitHeading: 'چه کسی مسئول کدام بخش است؟',
  splitTeam: 'تیم ویزارودز',
  splitLicensed: 'وکیل یا مشاور دارای مجوز',

  /** Next band. Stitch. */
  nextLead: 'مسیرها و تیم ویزارودز را بشناسید یا ارزیابی را شروع کنید:',
  nextNav: 'گام بعدی',
} as const;

/**
 * Template 06, /fa/pricing (spec 06 §9): interface labels for the instalment
 * board and the refund slips. AWAITING APPROVAL; none of them carries an
 * amount. Every price, heading and sentence of the page still comes from the
 * admin document (lib/pricing/*), and the board's phase, instalment and
 * refund text from the route guides, word for word.
 */
export const pricingLabels = {
  /** Board eyebrow (Stitch «ساختار مرحله‌ای پرداخت»; the h2 stays admin copy). */
  boardEyebrow: 'ساختار مرحله‌ای پرداخت',
  both: 'هر دو مسیر',
  /** Segmented control name and its live announcement. */
  viewGroup: 'نمایش مسیر',
  viewing: (option: string) => `نمایش: ${option}`,
  /** Phase 3 has no instalment. */
  noPayment: 'پرداختی در این فاز نیست',
  phase: (n: string) => `فاز ${n}`,
  instalment: (n: string) => `قسط ${n}`,
  guideOf: (route: string) => `راهنمای مسیر ${route}`,
  fullText: (route: string) => `متن کامل در راهنمای ${route}`,
  sameStructure: (route: string) => `همین ساختار در راهنمای ${route}`,
  sameStructureLead: 'همین چهار فاز و سه قسط در راهنمای مسیرهای دیگر:',
  deliverables: (route: string) => `خروجی‌های فاز اول در مسیر ${route}`,
  /** Board foot (Stitch) and its link to the contact page. */
  otherDestinations: 'برای مقصدهای دیگر، شرایط پرداخت را از تیم بپرسید.',
  askTeam: 'تماس با ویزارودز',
  /** Masthead ghost → /fa/services (Stitch «خدمات و نحوهٔ همکاری»), v2 only. */
  services: 'خدمات و نحوه‌ی همکاری',
} as const;
