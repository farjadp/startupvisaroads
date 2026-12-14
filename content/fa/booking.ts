// ============================================================================
// content/fa/booking.ts
// Our own booking flow on /fa/book-meeting (spec 19-1 phase 2). NEW PERSIAN
// COPY, AWAITING FARJAD'S APPROVAL, except where a line says where it comes
// from. Client-safe (no content imports): the answer lists, built from the
// live quiz and the destinations atlas, are in ./booking-options.ts and
// reach the browser as props.
// ============================================================================
export const flow = {
  railLabel: 'مراحل رزرو',
  steps: ['چند پرسش کوتاه', 'زمان جلسه', 'اطلاعات شما', 'بازبینی و تأیید'] as const,
  stepShort: ['پرسش‌ها', 'زمان', 'اطلاعات', 'تأیید'] as const,
  stepDone: 'انجام شد',
  stepN: (i: number) => `گام ${fa(i)}`,
  stepOf: (i: number, n: number) => `گام ${fa(i)} از ${fa(n)}`,
  stepCurrent: 'گام فعلی',
  railLocked: 'اول گام قبل را کامل کنید',
  /** Stitch notice (spec 19-1 §9). */
  notice: 'این جلسه ارزیابی اولیه است؛ نتیجهٔ ویزا یا پذیرش را تضمین نمی‌کند.',
  back: 'بازگشت',
  prevStep: 'مرحلهٔ قبل',

  intake: {
    title: 'چند پرسش کوتاه',
    lead: 'سه پرسش، هر کدام با یک انتخاب. کمک می‌کند جلسه از دقیقه‌ی اول درباره‌ی وضعیت شما باشد.',
    counter: (i: number, n: number) => `پرسش ${fa(i)} از ${fa(n)}`,
    route: 'کدام مقصد برایتان جالب‌تر است؟',
    moreRoutes: 'سایر مقصدها',
    moreRoutesCount: (n: number) => `${fa(n)} مقصد دیگر`,
    /** which-path business question, reworded for the added investor answer. */
    stage: 'وضعیت شما امروز کدام است؟',
    answersLabel: 'پاسخ‌های شما',
    change: 'تغییر',
    noteLabel: 'چیزی هست که بخواهید پیش از جلسه بدانیم؟',
    optional: 'اختیاری',
    noteHint: 'شماره‌ی پاسپورت، اطلاعات مالی یا مدارک شخصی ننویسید. این متن فقط نزد ما می‌ماند.',
    noteCount: (n: number) => `${fa(n)} از ۱۰۰۰ نویسه`,
    next: 'ادامه: انتخاب زمان',
    prefilled: (title: string) =>
      title ? `پاسخ‌هایتان از ارزیابی مسیر آمد (${title}). اگر لازم است تغییرشان دهید.` : 'پاسخ‌هایتان از ارزیابی مسیر آمد. اگر لازم است تغییرشان دهید.',
  },

  time: {
    title: 'زمان جلسه را انتخاب کنید',
    lead: 'جلسه‌ی آنلاین ۶۰ دقیقه‌ای و رایگان در Google Meet.',
    zoneLabel: 'منطقه‌ی زمانی شما',
    /** Followed by the zone's name: «زمان‌ها به وقت تهران». */
    zoneLine: 'زمان‌ها به وقت',
    nowThere: (t: string) => `اکنون ${t}`,
    zoneChange: 'تغییر',
    prevWeek: 'هفته‌ی قبل',
    nextWeek: 'هفته‌ی بعد',
    weekRange: (a: string, b: string) => `${a} تا ${b}`,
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
    phoneHint: 'با کد کشور، مثل ⁦+98 912 123 4567⁩',
    whatsappSame: 'شماره‌ی واتس‌اپ همان شماره‌ی تلفن است',
    whatsapp: 'شماره‌ی واتس‌اپ',
    telegram: 'آیدی تلگرام',
    telegramHint: 'مثل ⁦@username⁩',
    consent: 'موافقم ⁦VisaRoads Inc.⁩ اطلاعات این فرم را فقط برای هماهنگی همین جلسه نگه دارد و با من تماس بگیرد.',
    /** Names every recipient (security review M3): Google, Telegram, Resend. */
    privacy: (months: number) =>
      `این سرویس‌ها بخشی از اطلاعات شما را می‌گیرند: گوگل (تقویم و ⁦Meet⁩) نام و ایمیل شما را برای ساختن جلسه و فرستادن دعوت‌نامه؛ تلگرام خلاصه‌ی رزرو را با نام کوچک، بی تماس و یادداشت، برای تیم ما؛ ⁦Resend⁩، سرویس ایمیل ما، نام و ایمیل شما را اگر ایمیل تأیید بفرستیم. اطلاعات تا ${fa(months)} ماه پس از جلسه نگه داشته و بعد پاک می‌شود.`,
    privacyLink: 'حریم خصوصی',
    next: 'ادامه: بازبینی',
    errorsTitle: 'این موارد را درست کنید',
  },

  errors: {
    name: 'نام و نام خانوادگی را با حروف فارسی یا لاتین بنویسید، بی رقم و نشانی.',
    email: 'یک نشانی ایمیل درست بنویسید، مثل ⁦name@example.com⁩',
    phone: 'شماره را با کد کشور بنویسید، مثل ⁦+98 912 123 4567⁩',
    whatsapp: 'شماره‌ی واتس‌اپ را با کد کشور بنویسید، یا گزینه‌ی «همان شماره‌ی تلفن» را بزنید.',
    telegram: 'آیدی تلگرام ۵ تا ۳۲ حرف و رقم لاتین است، مثل ⁦@username⁩',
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
    pendingTitle: 'پاسخ تقویم دیر رسید',
    pending: 'هنوز معلوم نیست جلسه ساخته شد یا نه. اگر تا چند دقیقه دعوت‌نامه‌ی گوگل آمد، جلسه ثبت شده است. می‌توانید دوباره «تأیید و رزرو» را بزنید؛ جلسه‌ی دوم ساخته نمی‌شود.',
    existsTitle: 'برای این ایمیل جلسه‌ای ثبت شده است',
    exists: 'با هر ایمیل یک جلسه‌ی پیش رو می‌شود گرفت. برای زمان دیگر، با لینک «لغو یا رزرو دوباره» در دعوت‌نامه‌ی گوگل جلسه‌ی قبلی را لغو کنید، یا در تلگرام بنویسید.',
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
    when: (date: string, time: string) => `${date}، ساعت ${time}`,
    hello: (name: string) => (name ? `${name}، رزرو شما:` : 'رزرو شما:'),
    close: 'بستن',
    timeRange: (a: string, b: string) => `${a} تا ${b}`,
    stateBooked: 'رزرو شده',
    stateCancelled: 'لغو شده',
    statePast: 'زمانش گذشته',
  },

  closed: {
    title: 'رزرو آنلاین امروز پر شده است',
    lead: 'ظرفیت رزرو آنلاین برای امروز تمام شده است. در تلگرام بنویسید تا زمانی هماهنگ کنیم، یا فردا دوباره سر بزنید.',
    telegram: 'نوشتن در تلگرام',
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
