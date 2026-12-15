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
  askTelegram: 'سؤال دارید؟ در تلگرام بپرسید', // the live rail link (FaPageLayout)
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
  /**
   * TODO(owner) — services: noindex until original copy approved. SEO gate
   * 14 Dec 2026: 65% of the page repeated /fa and /fa/mentorship and its six
   * FAQ items duplicated their FAQ markup. Until Farjad supplies original
   * copy, /fa/services is noindex,follow, out of the sitemap, unpaired (no
   * hreflang), has no FAQPage, and shows only the itinerary, the document
   * sheet and links (lib/fa/paths › FA_NOINDEX, FA_PAIRED).
   */
  noindexTodo: true,
  /** Link row that replaces the copied FAQ (existing wording: the FAQ stop label). */
  faqLink: 'سؤالات متداول',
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

/**
 * Template 07, the route finder (/fa/which-path) and the US readiness desk
 * (/fa/usa/assessment): interface labels only (spec 07 §9). AWAITING
 * APPROVAL, each one a label or a line that describes the real flow; no
 * figure, date, status or promise. Questions, options, result titles, the
 * «why» text, the lead copy and every US string stay live content
 * (content/fa/which-path.ts, components/usa/UsaAssessment.tsx).
 *
 * HELD (not rendered until written and approved, Farjad 14 Dec 2026): the
 * nine per-result «next step» lines and the seven short ledger labels; the
 * ledger shows the live option label with the full question as its name.
 */
export const assessmentLabels = {
  /** Pane label over the question (a <p>, not the h1). Stitch. */
  paneLabel: 'ارزیابی رایگان مسیر',
  /** Visual pane caption while answering. Stitch. */
  caption: 'مسیر خود را با هفت پاسخ شفاف کنید',
  /** Visual pane counter. */
  counter: (n: string, total: string) => `گام ${n} از ${total}`,
  resultCounter: 'نتیجه‌ی ارزیابی',
  /** Result stamp (decision 14 Dec 2026: Stitch wording). */
  resultBadge: 'پیشنهاد برای مطالعه',
  whyLabel: 'چرا این مسیر؟',
  /** The too-early result links to /mentorship; «راهنمای کامل این مسیر» would be wrong there. */
  tooEarlyGuide: 'درباره‌ی منتورشیپ',
  edit: 'ویرایش پاسخ‌ها',
  fastFinish: 'نتیجه‌ی به‌روز',
  disabledHint: 'اول یک گزینه را انتخاب کنید',
  /** Ledger (the answers box on the visual pane). */
  ledgerHead: 'پاسخ‌های شما',
  ledgerHint: 'برای تغییر هر پاسخ، روی آن بزنید',
  ledgerEmpty: 'پاسخ‌هایتان این‌جا جمع می‌شوند.',
  ledgerChip: (question: string, answer: string) => `${question} ${answer}. تغییر پاسخ`,
  /**
   * Lead card, v2 only: the rule is «email or Telegram» (validateWhichPathLead),
   * so neither field is called optional; both carry the rule as their hint,
   * in the existing error wording.
   */
  leadTelegram: 'آیدی تلگرام',
  leadContactHint: 'ایمیل یا آیدی تلگرام را وارد کنید',
  /** Lead card: inline errors (the server's own rule, said before sending). */
  errors: {
    name: 'نام را وارد کنید',
    contact: 'ایمیل یا آیدی تلگرام را وارد کنید',
    contactEmail: 'این ایمیل معتبر نیست؛ ایمیل درست یا آیدی تلگرام را وارد کنید',
    email: 'ایمیل را وارد کنید',
    emailInvalid: 'یک ایمیل معتبر وارد کنید',
  },
  /** One line above each submit button: exactly what the live payload carries. */
  privacyLead: 'با ارسال، نام، راه تماس و هفت پاسخ شما برای تیم ویزارودز فرستاده می‌شود.',
  privacyUsa: 'با ارسال، پاسخ‌ها و راه تماس شما برای تیم ویزارودز فرستاده می‌شود.',
  required: 'الزامی',
  noscript: 'ارزیابی به جاوااسکریپت نیاز دارد. می‌توانید مستقیم در تلگرام بپرسید.',
  /** Default desk photograph (public/fa/img/which-path.webp). */
  defaultAlt: 'جاده‌ی سنگ‌ریزه‌ای میان دو دیوار سنگی که در مه دور می‌شود',
  /** Intro band flag strip (live aria-label of the v1 strip). */
  flagStrip: 'رفتن به اطلس مسیرها',
  /** US desk: masthead action and the verdict pane's name. */
  usaStart: 'شروع ارزیابی',
  usaVerdict: 'نتیجه‌ی زنده',
  /** /fa/contact channel ۰۳ in v2 only: the quiz has seven questions, not six (spec 07 §9). */
  contactQuizFix: { from: 'شش سؤال', to: 'هفت سؤال' },
} as const;

/**
 * Template 08, /fa/book-meeting (spec 08). New Persian page; AWAITING
 * APPROVAL, all of it. The h1, the welcome, the free-session note, the
 * reminders, the checklist and the contact block are faithful translations
 * of the live English page (app/[locale]/(public)/book-meeting/page.tsx),
 * kept whole by decision of 14 Dec 2026, including the recording rule and
 * the «Data Processors» sentence (owner confirmation pending: do not add or
 * remove). The other lines describe what Google's booking frame does.
 */
export const bookingLabels = {
  h1: 'رزرو جلسه',
  crumbHome: 'خانه',
  crumb: 'رزرو جلسه',
  /** The three steps happen inside Google's frame: a static legend, never a progress bar. */
  stepsLabel: 'مراحل رزرو',
  steps: ['زمان جلسه', 'مشخصات', 'تأیید'] as const,
  /** Sub-bar ring: the remembered quiz result (this browser only). */
  remembered: (title: string) => `مسیر پیشنهادی شما: ${title}`,

  /** English page chips, translated. */
  chips: ['جلسه‌ی آنلاین', 'جلسه‌های رایگان ۶۰ دقیقه‌ای', 'اطلاعات Google Meet پس از رزرو اضافه می‌شود'] as const,

  /** Workspace. */
  workspaceTitle: 'انتخاب روز و ساعت جلسه',
  clocksLabel: 'ساعت این لحظه',
  zones: [
    { id: 'Asia/Tehran', label: 'تهران' },
    { id: 'America/Toronto', label: 'تورنتو' },
    { id: 'Europe/Helsinki', label: 'هلسینکی' },
  ] as const,
  workingHours: 'ساعت کاری',
  clockNote: 'ساعت‌های تقویم به وقت دستگاه شما نمایش داده می‌شوند.',
  frameTitle: 'تقویم رزرو جلسه‌ی مشاوره‌ی رایگان',
  open: 'باز کردن تقویم',
  opening: 'تقویم در حال باز شدن است',
  tag: 'تقویم گوگل · با کلیک باز می‌شود',
  thirdParty:
    'با باز کردن تقویم، صفحه‌ی رزرو گوگل بارگذاری می‌شود. نام و ایمیلی که آن‌جا وارد می‌کنید را گوگل برای ساختن جلسه و فرستادن دعوت‌نامه می‌گیرد.',
  slow: 'تقویم باز نشد؟ صفحه‌ی رزرو را در زبانه‌ی تازه باز کنید یا در تلگرام وقت بگیرید.',
  newTab: 'صفحه‌ی رزرو در زبانه‌ی تازه',
  newWindow: '(در پنجره‌ی تازه)',
  skipFrame: 'رد شدن از تقویم',
  alternatives: 'راه‌های دیگر رزرو',
  telegram: 'وقت گرفتن در تلگرام',
  whatsapp: 'واتس‌اپ',

  /** Side panel. Title Stitch; lead from the English free-session line; list from the English chips and contact.disclaimer. */
  asideTitle: 'در این جلسه چه می‌گذرد؟',
  asideLead: 'آماده بیایید؛ برداشتی صادقانه از وضعیت خودتان و مسیری که با آن جور است می‌گیرید.',
  asideList: ['رایگان · ۶۰ دقیقه · آنلاین با Google Meet', 'تمرکز بر آماده‌سازی کسب‌وکار است', 'خدمات حقوقی مهاجرت و ثبت پرونده ارائه نمی‌شود'] as const,
  asideAlt: 'لپ‌تاپ روی لبه‌ی پنجره، رو به خیابانی شهری در روزی ابری',
  asideFoot: 'هنوز نمی‌دانید کدام مسیر؟',
  /** The photo strip above the help channels (15 Dec 2026). // در انتظار تأیید فرشاد */
  momentsTitle: 'جلسه‌ها و رویدادهای ما',
  momentsLead: 'بیشتر کار ما آنلاین است؛ این‌ها چند لحظه از جلسه‌ها با تیم‌ها و رویدادهایی است که در آن‌ها بوده‌ایم.',

  /** «After booking» ticket: what Google sends; guidance, never a confirmation. */
  ticketSub: 'پس از رزرو',
  ticketTitle: 'این‌ها به ایمیل شما می‌آید',
  ticketMeta: [
    { k: 'دعوت‌نامه', v: 'از طرف Google Calendar' },
    { k: 'لینک جلسه', v: 'Google Meet، داخل دعوت‌نامه' },
    { k: 'مدت', v: '۶۰ دقیقه' },
  ] as const,
  ticketNotice: 'اگر تا چند دقیقه ایمیلی نیامد، پوشه‌ی هرزنامه را ببینید یا در تلگرام خبر بدهید.',
  ticketStub: 'این بلیت را گوگل برایتان می‌فرستد',

  /** English page, translated: welcome. */
  welcomeTitle: 'سلام، دوست عزیز.',
  welcome:
    'ممنون که به ما اعتماد کردید. تمام تلاشمان را می‌کنیم تا پاسخ درستی برای نیازتان داشته باشیم. اطلاعاتی که از شما گرفته می‌شود فقط برای همین هدف به کار می‌رود و کسی مزاحمتان نمی‌شود.',
  privacyBox:
    'به شما اطمینان می‌دهیم که حریم خصوصی‌تان باارزش‌ترین دارایی شما و خط قرمز ماست. حتی بسیاری از همکاران ما در Data Processors (شرکت مادر) به این اطلاعات دسترسی ندارند.',
  /** English page, translated: free session. */
  freeTitle: 'جلسه‌های مشاوره رایگان است',
  free: 'جلسه‌ی مشاوره هزینه‌ای ندارد. زمانی را در تقویم انتخاب کنید، آماده بیایید، و ما برداشتی صادقانه از وضعیت شما و مسیری که با آن جور است به شما می‌دهیم.',
  freeItem: 'جلسه‌ی آنلاین یک‌ساعته، بدون هزینه',
  partners: { before: 'دفترهای مهاجرت و شرکا: از ', link: 'صفحه‌ی همکاری', middle: ' رزرو کنید یا به ', after: ' ایمیل بزنید.' },
  /** English page, translated: reminders. */
  remindersTitle: 'یادآوری‌های مهم',
  reminders: [
    { k: 'فقط منتورشیپ:', v: 'ما منتور استارتاپ هستیم و هرگز ادعا نکرده‌ایم وکیل یا مؤسسه‌ی مهاجرتی هستیم.' },
    { k: 'بستر:', v: 'همه‌ی جلسه‌ها در Google Meet برگزار می‌شوند.' },
    {
      k: 'حریم خصوصی و ضبط:',
      v: 'جلسه‌ها ضبط می‌شوند. نه ما و نه شما اجازه‌ی انتشار این جلسه‌ها را نداریم. انتشار بدون اجازه قطعاً پیگرد قانونی دارد. حریم خصوصی همه‌ی شرکت‌کنندگان کاملاً رعایت می‌شود.',
    },
  ] as const,
  checklistTitle: 'چک‌لیست شما برای یک جلسه‌ی موفق',
  checklist: [
    'همیشه ایمیلتان را بررسی کنید و مطمئن شوید ایمیل‌ها از طرف ما هستند.',
    'لینک جلسه به‌طور خودکار از طرف گوگل فرستاده می‌شود.',
    'دقیقاً سر ساعتی که رزرو کرده‌اید حاضر باشید.',
    'اطلاعات درست و دقیق به ما بدهید.',
  ] as const,
  /** English page, translated: contact block. */
  helpTitle: 'کمک لازم دارید؟',
  phone: 'تلفن',
  whatsappChat: 'در واتس‌اپ با ما گفت‌وگو کنید',
  email: 'ایمیل',
  telegramSupport: 'تلگرام',
  youtube: 'یوتیوب',
  /** contact.channels[4] label. */
  webinar: 'ثبت‌نام وبینار',
  webinarLead: 'جلسه‌ی گروهی رایگان را ترجیح می‌دهید؟',
} as const;
