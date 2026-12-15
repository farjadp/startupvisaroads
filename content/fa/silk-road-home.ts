// ============================================================================
// content/fa/silk-road-home.ts
// Copy for the website v2 (C04 Silk Road) Persian home page that differs from
// the live page, after Farjad's review of 14 Dec 2026. The live page
// (components/fa/FaHome.tsx) keeps reading content/fa/home.ts untouched, so
// with v2 off nothing changes.
//
// AWAITING APPROVAL: every string written here is new wording. Facts are
// restated from existing pages, never added:
//   · the journey's weeks: content/fa/mentorship.ts («هفته به هفته»):
//     week 1 diagnosis, weeks 2–6 the package, week 7 interview, week 8 the
//     road map and the introduction to a lawyer or RCIC;
//   · the three Iranian answers: content/fa/home.ts → iranian and
//     content/fa/faq.ts → docs (proof of funds, third-country biometrics,
//     certified translation);
//   · the free session: content/fa/booking.ts (60 minutes, Google Meet).
// ============================================================================
import type { FaCta, FaFaq } from '@/lib/fa/content';
import { home, CONTACT } from './home';

/** «ما دقیقاً چه کار می‌کنیم؟» as a journey: five ordered stops. */
export type JourneyStep = {
  title: string;
  /** When it happens, in the programme's own weeks. */
  when: string;
  /** What the reader brings to this stop. */
  bring: string;
  /** What the reader leaves with. */
  get: string;
  link?: FaCta;
};

export const journey = {
  /** Live heading and lead, unchanged (content/fa/home.ts → service). */
  heading: home.service.heading,
  lead: home.service.lead,
  bringLabel: 'چه می‌آورید',
  getLabel: 'چه می‌گیرید',
  listLabel: 'مراحل کار با ما',
  /** The desktop road's position line on the active card. // در انتظار تأیید فرشاد */
  stepOf: 'گام {i} از {n}',
  steps: [
    {
      title: 'گفت‌وگوی رایگان',
      when: 'پیش از شروع',
      bring: 'ایده یا کسب‌وکارتان، ترکیب تیم و سؤال‌هایی که دارید.',
      get: 'تصویر روشنی از جایی که امروز ایستاده‌اید و قدم بعدی.',
      link: { label: 'رزرو گفت‌وگو', href: '/book-meeting' },
    },
    {
      title: 'انتخاب مسیر',
      when: 'هفته‌ی ۱',
      bring: 'تیم، محصول، زبان و سرمایه‌ی امروزتان.',
      get: 'تشخیص صادقانه و مسیری که با وضع شما جور است. اگر مسیر برای شما نیست، همین هفته می‌گوییم.',
      link: { label: 'نقشه‌ی مسیرها', href: '/which-path' },
    },
    {
      title: 'بسته‌ی پذیرش',
      when: 'هفته‌ی ۲ تا ۶',
      bring: 'عددها، مشتری‌ها و شواهد بازارتان.',
      get: 'بیزینس‌پلن، مدل مالی و پیچ‌دک، به استانداردی که نهاد ارزیاب مقصد می‌خواند.',
    },
    {
      title: 'تمرین مصاحبه',
      when: 'هفته‌ی ۷',
      bring: 'وقت تمرین، به انگلیسی.',
      get: 'شبیه‌سازی جلسه‌ی ارزیابی با سؤال‌های واقعی، از جمله سؤال‌هایی که فقط از متقاضی ایرانی می‌پرسند.',
    },
    {
      // 15 Dec 2026 (Farjad): the lawyer hand-off is gone; the focus is Europe, where
      // the application to the evaluating body is the team's business case. // در انتظار تأیید فرشاد
      title: 'ارسال به نهاد ارزیاب',
      when: 'هفته‌ی ۸',
      bring: 'بسته‌ی آماده و مدارک تیم.',
      get: 'درخواست کسب‌وکارتان را با هم برای نهاد ارزیاب مقصد آماده و ارسال می‌کنیم، و نقشه‌ی ورود به بازار در ماه‌های بعد را می‌گیرید.',
    },
  ] as JourneyStep[],
  /** The one action at the end of the line: the live programme link. */
  cta: home.service.cta,
};

/**
 * Who we are, in Farjad's own words and figures (15 Dec 2026). He gave these
 * himself and asked for them on the home page; they replace the hero's
 * «مسیر کار در برنامه‌ی هشت‌هفته‌ای منتورشیپ». // در انتظار تأیید فرشاد
 */
export const heroIntro = 'تیم منتور استارتاپ و استارتاپ ویزا: از ایده تا MVP، و ورود به بازارهای بین‌المللی.';

export const proof = {
  eyebrow: 'ما که هستیم',
  heading: 'متخصص استارتاپ، از ایده تا بازار بین‌المللی',
  lead: 'ما تیم منتور استارتاپ و استارتاپ ویزا هستیم. تیم‌ها را برای ورود به بازارهای بین‌المللی رشد می‌دهیم؛ تخصص‌مان رساندن ایده به MVP است و بازارهای بین‌المللی را از نزدیک می‌شناسیم.',
  stats: [
    { value: 5, prefix: '', suffix: ' سال', label: 'حضور در این بازار' },
    { value: 50, prefix: '', suffix: '+', label: 'تیم استارتاپ ویزا که منتورشان بوده‌ایم' },
    { value: 30, prefix: 'حدود ', suffix: '', label: 'تیم دیگر، فقط در منتورشیپ استارتاپ' },
    { value: 300, prefix: 'حدود ', suffix: '', label: 'بنیان‌گذار در این تیم‌ها' },
    { value: 5000, prefix: '', suffix: '+', label: 'جلسه‌ی آنلاین در چهار سال اخیر؛ ۹۹٪ جلسه‌ها آنلاین بوده' },
    { value: 5, prefix: 'حدود ', suffix: ' میلیون دلار', label: 'سرمایه‌ای که تیم‌هایمان جذب کرده‌اند' },
  ],
  declined: { value: 300, text: 'نزدیک به ۳۰۰ تیم را نپذیرفته‌ایم. تمرکز ما روی کیفیت و تیم‌های واقعی است.' },
};

/** Atlas head. The live «چهار مسیر اصلی، چهار نهاد ارزیاب.» counted four while the atlas shows fourteen. */
export const atlasHead = {
  heading_1: 'هر مقصد،',
  heading_2: 'نهاد ارزیاب خودش.',
  sub: 'هر کشور نهاد ارزیاب و معیار خودش را دارد. آماده‌سازی برای پنل دانمارک با آماده‌سازی برای یک استان کانادا یکی نیست، و اولین کار ما این است که مسیر درست را با شما انتخاب کنیم.',
  /** The strip's arrow buttons (shown only when it scrolls). // در انتظار تأیید فرشاد */
  scrollBack: 'مقصدهای قبلی',
  scrollMore: 'مقصدهای بیشتر',
};

/**
 * /which-path is the route map now, not the seven-question quiz. The band under
 * the atlas and the hero's note under its button say so, in the v2 nav's map
 * wording (lib/silk-road/nav.ts → v2Nav, content/fa/tools.ts → eyebrow).
 * content/fa/home.ts keeps the live «هفت سؤال» for the v1 page.
 */
export const mapBand = {
  eyebrow: 'رایگان · بدون ثبت‌نام',
  body: 'همه‌ی مسیرها در یک نقشه: پاسپورت، زبان و پولتان را تنظیم کنید و ببینید کدام باز است و چرا.',
};
export const heroMapNote = 'همه‌ی مسیرها در یک نقشه، رایگان و بدون ثبت‌نام';

/** The founder note in the team band. Same meaning as the live note, plainer words. */
export const founderNote = {
  quote: 'ارزیاب اول کسب‌وکار شما را می‌خواند، بعد فرم را.',
  body: [
    'برای خیلی از مؤسسه‌ها شما یک شماره‌پرونده‌اید. برای ما بنیان‌گذاری هستید که باید جلوی یک کمیته بنشیند و از کسب‌وکارش دفاع کند، و کار ما آماده کردن شما برای همان جلسه است.',
    'وقتی اولین شرکتم را می‌ساختم، جایی مثل این نبود که سراغش بروم. Startup Visa Roads را برای همین ساختم.',
  ],
};

/**
 * A home FAQ entry. `more` is an internal link shown under the answer on the
 * page only; the FAQPage JSON-LD carries `q` and `a`, which are the visible text.
 */
export type HomeFaq = FaFaq & { more?: FaCta };

/** The three items of the old «مخصوص متقاضیان ایرانی» block, as questions. */
const iranianFaqs: HomeFaq[] = [
  {
    q: 'تمکن مالی را با حساب ایرانی و زیر تحریم چطور ثابت کنم؟',
    a: 'با گردش حساب شفاف و مدرکی که نشان دهد پول از کجا آمده، مثل فروش ملک، ارث یا سود شرکت. معمولاً حسابی در کشور ثالث هم لازم می‌شود که انتقال قانونی پول به آن سابقه داشته باشد. حواله‌ی غیررسمی و پول نقد بی‌سابقه قابل اثبات نیست، و این کار چند ماه طول می‌کشد؛ پس زود شروعش کنید.',
  },
  {
    q: 'متقاضی ایرانی انگشت‌نگاری و مصاحبه را کجا انجام می‌دهد؟',
    a: 'در یک کشور ثالث. کانادا و آمریکا در ایران سفارت ندارند، پس بیومتریک، معاینه‌ی پزشکی و مصاحبه‌ی احتمالی معمولاً در دبی، ایروان، آنکارا یا تفلیس انجام می‌شود. سفر، ویزای آن کشور و هزینه‌اش را از روز اول در برنامه بگذارید.',
  },
  {
    q: 'مدارک ایرانی را چطور برای پرونده آماده کنم؟',
    a: 'با ترجمه‌ی رسمی: مترجم رسمی قوه‌ی قضاییه ترجمه می‌کند، مهر و امضا می‌زند و کپی اصل مدرک کنارش می‌آید. ترجمه‌ی غیررسمی یا ترجمه‌ای که خودتان انجام بدهید پذیرفته نمی‌شود و برخی مدارک تأیید دادگستری و وزارت خارجه هم می‌خواهند. تأییدیه‌ی تحصیلی، سابقه‌ی شرکت در روزنامه‌ی رسمی و گواهی‌های بیمه را زودتر آماده کنید؛ مدرک ناقص پرونده را عقب می‌اندازد.',
  },
];

/** «از کجا شروع کنم؟» now describes the route map, not the old seven-question quiz. */
const START_Q = 'از کجا شروع کنم؟';
const startAnswer =
  'از نقشه‌ی مسیرها. مسیرهای باز را با پاسپورت، پول و تیم خودتان فیلتر می‌کنید و می‌بینید کدام‌ها با وضعیت امروزتان جور درمی‌آیند. اگر سؤالی ماند، در تلگرام یا واتساپ بپرسید یا یک جلسه‌ی مشاوره‌ی رایگان رزرو کنید.';

/** The live block's «what happened to the Canada start-up visa» link sits under the matching question. */
const CANADA_Q = 'ویزای استارتاپ کانادا بسته شده؟';

/**
 * The v2 home FAQ: the live six (the «start» answer updated, the Canada status
 * link under the Canada question), then the three Iranian questions. The
 * biometrics answer carries no link: no live guide covers where to give them.
 */
export const homeFaqs: HomeFaq[] = [
  ...home.faqs.map((f) => (f.q === START_Q ? { q: f.q, a: startAnswer } : f.q === CANADA_Q ? { ...f, more: home.iranian.cta } : f)),
  ...iranianFaqs,
];

/** «پنج راه برای رسیدن به ما». `icon` picks the drawn mark in SrChannels. */
export type HomeChannel = {
  icon: 'telegram' | 'phone' | 'map' | 'booking' | 'webinar';
  title: string;
  body: string;
  cta: FaCta;
  external?: boolean;
};

const live = home.channels.items;

export const channels = {
  label: home.channels.label,
  heading: home.channels.heading,
  items: [
    { icon: 'telegram', ...live[0] },
    { icon: 'phone', ...live[1] },
    {
      icon: 'map',
      title: 'نقشه‌ی مسیرها',
      body: 'مسیرهای باز را با پاسپورت، پول و تیم خودتان فیلتر کنید.',
      cta: { label: 'باز کردن نقشه', href: '/which-path' },
    },
    { icon: 'booking', ...live[3], cta: { label: live[3].cta.label, href: '/book-meeting' } },
    { icon: 'webinar', ...live[4] },
  ] as HomeChannel[],
};

/** The home page's closing band (replaces the shell's gold band on / only). */
export const homeClosing = {
  kicker: 'پذیرش تیم‌های جدید',
  title: 'یک ساعت درباره‌ی تیم شما حرف بزنیم',
  body: 'جلسه‌ی اول رایگان است و آنلاین، در Google Meet. وضعیت تیم و کسب‌وکارتان را با هم مرور می‌کنیم و قدم بعدی را روشن می‌کنیم. اگر فقط یک سؤال کوتاه دارید، در تلگرام بپرسید.',
  primary: { label: 'رزرو جلسه‌ی رایگان', href: '/book-meeting' } as FaCta,
  secondary: { label: 'پرسیدن در تلگرام', href: CONTACT.telegram } as FaCta,
};

/** Video block labels. */
export const videoLabels = {
  /** Live label of the play chip (components/fa/VideoCard.tsx). */
  play: 'پخش',
  /** Live label of the channel link (components/fa/VideoRail.tsx). */
  channel: 'کانال @FarjadTalks',
  /* The band reads the channel's RSS feed (lib/silk-road/youtube-feed.ts). // در انتظار تأیید فرشاد */
  subscribe: 'عضویت در کانال یوتیوب',
  latest: 'تازه‌ترین',
  popular: 'پربازدیدترین',
  tabsLabel: 'ترتیب ویدئوها',
  /** Exactly what the feed says: how many recent videos it lists and their summed views. No subscriber count. */
  stat: '{n} ویدئوی اخیر کانال · روی هم {views} بازدید',
  views: 'بازدید',
};

/** Alt text for a team member's real photograph (content/team.ts → photo). */
export const teamPhotoAlt = (nameFa: string) => `عکس ${nameFa}`;
