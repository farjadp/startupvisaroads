// ============================================================================
// content/fa/booking.ts
// Our own booking flow on /fa/book-meeting (spec 19-1 phase 2). NEW PERSIAN
// COPY, AWAITING FARJAD'S APPROVAL, except where a line says where it comes
// from. Answer wording reuses the live which-path quiz (content/fa/which-path.ts)
// and the destinations list (content/fa/silk-road.ts) so one answer reads the
// same everywhere.
// ============================================================================
import { questions } from './which-path';
import { atlasDestinations } from './silk-road';
import type { HorizonKey, RouteKey, StageKey } from '@/lib/booking/schema';

const fromQuiz = (id: 'business' | 'horizon') => {
  const q = questions.find((x) => x.id === id);
  if (!q) throw new Error(`which-path question ${id} missing`);
  return q;
};
const business = fromQuiz('business');
const horizon = fromQuiz('horizon');

export type Option<K extends string> = { value: K; label: string; detail?: string };

/** (a) Destinations: the 15 real ones (atlas order) and «not yet». */
export const ROUTE_OPTIONS: Option<RouteKey>[] = [
  ...atlasDestinations.map((d) => ({ value: d.key as RouteKey, label: d.name })),
  { value: 'unsure', label: 'هنوز نمی‌دانم' },
];

/** (b) Situation: which-path's four «business» answers (same words), plus investor (new). */
export const STAGE_OPTIONS: Option<StageKey>[] = [
  ...(['revenue', 'mvp', 'idea', 'none'] as const).map((v) => {
    const o = business.options.find((x) => x.value === v);
    if (!o) throw new Error(`which-path business option ${v} missing`);
    return { value: v, label: o.label, detail: o.detail };
  }),
  { value: 'investor', label: 'سرمایه‌گذارم', detail: 'می‌خواهم سرمایه بگذارم یا از مسیر سرمایه‌گذاری بروم' },
];

/** (c) When: which-path's «horizon» answers, same words. */
export const HORIZON_OPTIONS: Option<HorizonKey>[] = horizon.options.map((o) => ({ value: o.value as HorizonKey, label: o.label, detail: o.detail }));

export const labelOf = <K extends string>(options: Option<K>[], v: string) => options.find((o) => o.value === v)?.label ?? v;

export const flow = {
  railLabel: 'مراحل رزرو',
  steps: ['چند پرسش کوتاه', 'زمان جلسه', 'اطلاعات شما', 'بازبینی و تأیید'] as const,
  stepShort: ['پرسش‌ها', 'زمان', 'اطلاعات', 'تأیید'] as const,
  stepDone: 'انجام شد',
  stepCurrent: 'گام فعلی',
  railLocked: 'اول گام قبل را کامل کنید',
  /** Stitch notice (spec 19-1 §9). */
  notice: 'این جلسه ارزیابی اولیه است؛ نتیجهٔ ویزا یا پذیرش را تضمین نمی‌کند.',
  back: 'بازگشت',

  intake: {
    title: 'چند پرسش کوتاه',
    lead: 'سه پرسش، هر کدام با یک انتخاب. کمک می‌کند جلسه از دقیقه‌ی اول درباره‌ی وضعیت شما باشد.',
    counter: (i: number, n: number) => `پرسش ${fa(i)} از ${fa(n)}`,
    route: 'کدام مقصد برایتان جالب‌تر است؟',
    /** which-path business question, reworded for the added investor answer. */
    stage: 'وضعیت شما امروز کدام است؟',
    /** which-path horizon question (live wording). */
    horizon: horizon.title,
    answersLabel: 'پاسخ‌های شما',
    change: 'تغییر',
    noteLabel: 'چیزی هست که بخواهید پیش از جلسه بدانیم؟',
    optional: 'اختیاری',
    noteHint: 'شماره‌ی پاسپورت، اطلاعات مالی یا مدارک شخصی ننویسید. این متن فقط نزد ما می‌ماند.',
    noteCount: (n: number) => `${fa(n)} از ۱۰۰۰ نویسه`,
    next: 'ادامه: انتخاب زمان',
    prefilled: (title: string) => `پاسخ‌هایتان در ارزیابی مسیر آمد: ${title}. اگر لازم است تغییرشان دهید.`,
  },

  time: {
    title: 'زمان جلسه را انتخاب کنید',
    lead: 'جلسه‌ی آنلاین ۶۰ دقیقه‌ای و رایگان در Google Meet.',
    zoneLabel: 'منطقه‌ی زمانی شما',
    zoneHint: 'ساعت‌ها به این منطقه نمایش داده می‌شوند. تغییر آن زمان جلسه را عوض نمی‌کند، فقط نمایش را.',
    zoneCommon: 'پرکاربرد',
    zoneAll: 'همه‌ی منطقه‌ها',
    daysLabel: 'روزها',
    daysHint: 'با کلیدهای جهت میان روزها بروید.',
    dayFree: (n: number) => `${fa(n)} وقت آزاد`,
    dayFull: 'پر',
    dayToday: 'امروز',
    slotsLabel: (day: string) => `ساعت‌های آزاد ${day}`,
    slotEnd: (t: string) => `تا ${t}`,
    nextDay: (day: string) => `نخستین روز آزاد: ${day}`,
    empty: 'در این روز وقت آزاد نیست.',
    emptyWindow: 'در روزهای پیش رو وقت آزادی نمانده است. در تلگرام بنویسید تا زمانی هماهنگ کنیم.',
    loading: 'در حال گرفتن زمان‌های آزاد',
    error: 'زمان‌ها بارگیری نشد.',
    errorLead: 'اتصال به تقویم برقرار نشد. دوباره امتحان کنید یا از تقویم گوگل یا تلگرام وقت بگیرید.',
    retry: 'دوباره امتحان کنید',
    useGoogle: 'رزرو با تقویم گوگل',
    chosen: (when: string) => `زمان انتخاب‌شده: ${when}`,
    toronto: (when: string) => `به وقت تورنتو: ${when}`,
    pickFirst: 'اول یک ساعت را انتخاب کنید.',
    next: 'ادامه: اطلاعات شما',
  },

  details: {
    title: 'اطلاعات شما',
    lead: 'برای فرستادن دعوت‌نامه و هماهنگی همین جلسه.',
    required: 'لازم',
    name: 'نام و نام خانوادگی',
    email: 'ایمیل',
    emailHint: 'دعوت‌نامه‌ی گوگل با لینک جلسه به این نشانی می‌آید.',
    phone: 'شماره‌ی تلفن',
    phoneHint: 'با کد کشور، مثل +98 912 123 4567',
    whatsappSame: 'شماره‌ی واتس‌اپ همان شماره‌ی تلفن است',
    whatsapp: 'شماره‌ی واتس‌اپ',
    telegram: 'آیدی تلگرام',
    telegramHint: 'مثل @username',
    consent: 'موافقم VisaRoads Inc. اطلاعات این فرم را فقط برای هماهنگی همین جلسه نگه دارد و با من تماس بگیرد.',
    privacy: (months: number) =>
      `گوگل (تقویم و Meet) برای ساختن جلسه نام و ایمیل شما را می‌گیرد. خلاصه‌ی رزرو با نام کوچک، بی تماس و یادداشت، برای تیم در تلگرام می‌رود. اطلاعات تا ${fa(months)} ماه پس از جلسه نگه داشته و بعد پاک می‌شود.`,
    privacyLink: 'حریم خصوصی',
    next: 'ادامه: بازبینی',
    errorsTitle: 'این موارد را درست کنید',
  },

  errors: {
    name: 'نام و نام خانوادگی را بنویسید.',
    email: 'یک نشانی ایمیل درست بنویسید، مثل name@example.com',
    phone: 'شماره را با کد کشور بنویسید، مثل +98 912 123 4567',
    whatsapp: 'شماره‌ی واتس‌اپ را با کد کشور بنویسید، یا گزینه‌ی «همان شماره‌ی تلفن» را بزنید.',
    telegram: 'آیدی تلگرام ۵ تا ۳۲ حرف و رقم لاتین است، مثل @username',
    consent: 'برای رزرو، موافقت با نگه‌داری اطلاعات لازم است.',
    note: 'یادداشت حداکثر ۱۰۰۰ نویسه است.',
    route: 'مقصد را انتخاب کنید.',
    stage: 'وضعیت را انتخاب کنید.',
    horizon: 'بازه‌ی زمانی را انتخاب کنید.',
    start: 'زمان جلسه را دوباره انتخاب کنید.',
    tz: 'منطقه‌ی زمانی را دوباره انتخاب کنید.',
  },

  review: {
    title: 'بازبینی و تأیید',
    lead: 'یک بار نگاه کنید. با تأیید، جلسه در تقویم ساخته می‌شود و گوگل دعوت‌نامه را می‌فرستد.',
    passLabel: 'پیش‌نویس بلیت',
    when: 'زمان',
    zone: 'منطقه‌ی زمانی',
    who: 'نام',
    email: 'ایمیل',
    phone: 'تلفن',
    whatsapp: 'واتس‌اپ',
    telegram: 'تلگرام',
    route: 'مقصد',
    stage: 'وضعیت',
    horizon: 'بازه',
    note: 'یادداشت',
    none: '—',
    changeTime: 'تغییر زمان',
    changeDetails: 'تغییر اطلاعات',
    changeAnswers: 'تغییر پاسخ‌ها',
    confirm: 'تأیید و رزرو',
    submitting: 'در حال رزرو…',
    taken: 'این زمان همین الان پر شد؛ زمان دیگری انتخاب کنید.',
    failedTitle: 'رزرو انجام نشد',
    failed: 'جلسه ساخته نشد و چیزی ثبت نشد. دوباره امتحان کنید یا در تلگرام بنویسید.',
    rate: 'تعداد درخواست‌ها زیاد است. چند دقیقه‌ی دیگر دوباره امتحان کنید.',
    invalid: 'چند مورد نیاز به اصلاح دارد.',
  },

  done: {
    sub: 'بلیت جلسه',
    title: 'جلسه‌ی شما رزرو شد',
    lead: 'دعوت‌نامه‌ی گوگل با لینک جلسه به ایمیل شما فرستاده شد.',
    ref: 'شماره‌ی رزرو',
    date: 'تاریخ',
    time: 'ساعت',
    zone: 'منطقه‌ی زمانی',
    length: 'مدت',
    lengthValue: '۶۰ دقیقه · Google Meet',
    meet: 'لینک جلسه در دعوت‌نامه‌ی گوگل است.',
    spam: 'اگر تا چند دقیقه ایمیلی نیامد، پوشه‌ی هرزنامه را ببینید یا در تلگرام خبر بدهید.',
    ics: 'افزودن به تقویم',
    icsHint: 'فایل ‎.ics برای تقویم گوشی یا رایانه',
    manage: 'لغو یا رزرو دوباره',
    manageHint: 'این لینک در دعوت‌نامه هم هست. با آن می‌توانید جلسه را لغو کنید و زمان تازه بگیرید.',
    stub: 'تا دیدار',
  },

  manage: {
    title: 'مدیریت رزرو',
    loading: 'در حال باز کردن رزرو',
    invalid: 'این لینک معتبر نیست یا کامل کپی نشده است. در تلگرام بنویسید تا کمک کنیم.',
    cancelled: 'این جلسه لغو شده است.',
    past: 'زمان این جلسه گذشته است.',
    cancel: 'لغو جلسه',
    cancelConfirm: 'جلسه لغو شود؟ دعوت‌نامه‌ی گوگل هم لغو می‌شود و این کار برنمی‌گردد.',
    cancelYes: 'بله، لغو شود',
    cancelNo: 'نه، بماند',
    cancelling: 'در حال لغو…',
    cancelledNow: 'جلسه لغو شد. گوگل لغو را به ایمیلتان خبر می‌دهد.',
    cancelFailed: 'لغو انجام نشد. دوباره امتحان کنید یا در تلگرام خبر بدهید.',
    rebook: 'رزرو زمان تازه',
    close: 'بستن',
  },

  fallback: {
    title: 'رزرو با تقویم گوگل',
    lead: 'تقویم خودمان الان در دسترس نیست. از تقویم گوگل یا تلگرام وقت بگیرید.',
  },

  noscript: 'رزرو در این صفحه به جاوااسکریپت نیاز دارد. بدون آن، از صفحه‌ی رزرو گوگل یا تلگرام وقت بگیرید.',
  eventTitle: (ref: string) => `جلسه‌ی مشاوره‌ی VisaRoads · ${ref}`,
} as const;

const DIGITS = '۰۱۲۳۴۵۶۷۸۹';
function fa(n: number | string): string {
  return String(n).replace(/[0-9]/g, (d) => DIGITS[Number(d)]);
}

/** Persian names for common zones in the select (the rest show their IANA id). */
export const ZONE_NAMES: Record<string, string> = {
  'Asia/Tehran': 'تهران',
  'America/Toronto': 'تورنتو',
  'Europe/Helsinki': 'هلسینکی',
  'America/Vancouver': 'ونکوور',
  'America/Montreal': 'مونترال',
  'America/Halifax': 'هالیفاکس',
  'America/Edmonton': 'ادمونتون',
  'America/New_York': 'نیویورک',
  'America/Los_Angeles': 'لس‌آنجلس',
  'Europe/London': 'لندن',
  'Europe/Amsterdam': 'آمستردام',
  'Europe/Copenhagen': 'کپنهاگ',
  'Europe/Berlin': 'برلین',
  'Europe/Paris': 'پاریس',
  'Europe/Madrid': 'مادرید',
  'Europe/Rome': 'رم',
  'Europe/Stockholm': 'استکهلم',
  'Europe/Tallinn': 'تالین',
  'Europe/Istanbul': 'استانبول',
  'Asia/Dubai': 'دبی',
  'Asia/Baku': 'باکو',
  'Asia/Yerevan': 'ایروان',
  'Asia/Tbilisi': 'تفلیس',
  'Australia/Sydney': 'سیدنی',
};

/** Shown first in the select (spec 19-1 §5.6): Tehran, Toronto, Helsinki, then the rest of the common ones. */
export const COMMON_ZONES = Object.keys(ZONE_NAMES);
