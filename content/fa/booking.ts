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
  /** Under the rail until step 4: the booking is made only by the last button. */
  confirmReminder: 'یادتان باشد: جلسه فقط وقتی رزرو می‌شود که در گام آخر «تأیید و رزرو» را بزنید.',
  /** Stitch notice (spec 19-1 §9). */
  notice: 'این جلسه ارزیابی اولیه است؛ نتیجهٔ ویزا یا پذیرش را تضمین نمی‌کند.',
  back: 'بازگشت',
  prevStep: 'مرحلهٔ قبل',

  intake: {
    title: 'چند پرسش کوتاه',
    lead: 'سه پرسش، هر کدام با یک انتخاب. کمک می‌کند جلسه از دقیقه‌ی اول درباره‌ی وضعیت شما باشد.',
    counter: (i: number, n: number) => `پرسش ${fa(i)} از ${fa(n)}`,
    route: 'کدام مقصد برایتان جالب‌تر است؟',
    doorTitle: 'این جلسه برای کیست؟',
    doorPerson: 'برای خودم',
    doorPersonDetail: 'کارآفرین یا متخصص، برای مسیر خودم',
    doorBusiness: 'برای کسب‌وکارم',
    doorBusinessDetail: 'مشاور، آژانس، شتاب‌دهنده یا شرکت (B2B)',
    b2bRoute: 'مشتری‌ها یا تیم شما بیشتر به کدام مقصد فکر می‌کنند؟',
    b2bStage: 'کسب‌وکار شما چیست؟',
    b2bTopic: 'درباره‌ی چه صحبت کنیم؟',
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
    /** «Who attends» under the chosen time (lib/booking/attendance.ts). */
    attendTitle: 'چه کسانی در جلسه‌اند',
    attendSure: 'حضورشان قطعی است',
    attendMaybe: 'ممکن است به جلسه بپیوندند',
    attendNote: 'بسته به مسیر و موضوع شما، یکی از این منتورها هم ممکن است بیاید.',
    linkedin: 'لینکدین',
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
    dayOff: 'تعطیل',
    emptyOff: 'این روز تعطیل است و جلسه برگزار نمی‌شود.',
    dayToday: 'امروز',
    slotsLabel: (day: string) => `ساعت‌های آزاد ${day}`,
    slotEnd: (t: string) => `تا ${t}`,
    nextDay: (day: string) => `نخستین روز آزاد: ${day}`,
    empty: 'در این روز وقت آزاد نیست.',
    emptyWindow: 'در روزهای پیش رو وقت آزادی نمانده است. در تلگرام بنویسید تا زمانی هماهنگ کنیم.',
    loading: 'در حال گرفتن زمان‌های آزاد',
    error: 'زمان‌ها بارگیری نشد.',
    // در انتظار تأیید فرشاد (15 Dec 2026: Google's frame is no longer offered)
    errorLead: 'اتصال به تقویم برقرار نشد. دوباره امتحان کنید یا در تلگرام یا واتس‌اپ وقت بگیرید.',
    retry: 'دوباره امتحان کنید',
    // در انتظار تأیید فرشاد
    useGoogle: 'رزرو از راه دیگر',
    chosen: (when: string) => `زمان انتخاب‌شده: ${when}`,
    toronto: (when: string) => `به وقت تورنتو: ${when}`,
    clocksLabel: 'زمان جلسه در دو منطقه‌ی زمانی',
    yourTime: 'ساعت شما',
    teamTime: 'ساعت تیم ما',
    sameZone: 'هم‌زمان با تیم ما',
    day: 'روز',
    night: 'شب',
    zoneCheck: 'اگر هنگام جلسه جای دیگری هستید، منطقه‌ی زمانی را تغییر دهید.',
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
    phoneHint: 'کشور را انتخاب کنید و شماره را بی صفر اول بنویسید، مثل ⁦912 123 4567⁩',
    /** 15 Dec 2026 (Farjad). // در انتظار تأیید فرشاد */
    country: 'کد کشور',
    emailTypo: (s: string) => `منظورتان ⁦${s}⁩ بود؟`,
    emailTypoUse: 'بله، همین را بگذار',
    guests: 'همراهان در جلسه (اختیاری)',
    guestsHint: 'اگر هم‌بنیان‌گذار یا عضو دیگری از تیم در جلسه است، ایمیلش را بنویسید؛ دعوت‌نامه‌ی گوگل برای او هم می‌رود. تا ۵ نفر.',
    guestN: (n: number) => `ایمیل همراه ${fa(n)}`,
    guestAdd: 'افزودن همراه',
    guestRemove: (n: number) => `حذف همراه ${fa(n)}`,
    guestsFull: 'حداکثر ۵ همراه.',
    recordingTitle: 'جلسه ضبط می‌شود',
    recording: 'جلسه را ضبط می‌کنیم تا بعداً به آن برگردیم. فایل ضبط‌شده را بدون اجازه‌ی همه‌ی شرکت‌کنندگان منتشر نمی‌کنیم و با کسی به اشتراک نمی‌گذاریم. حریم خصوصی شما برای ما محترم است.',
    whatsappSame: 'شماره‌ی واتس‌اپ همان شماره‌ی تلفن است',
    whatsapp: 'شماره‌ی واتس‌اپ',
    telegram: 'آیدی تلگرام',
    telegramHint: 'فقط آیدی را بنویسید، بی ⁦@⁩. بعد از رزرو، چک‌لیست جلسه را در تلگرام می‌گیرید.',
    consent: 'موافقم ⁦VisaRoads Inc.⁩ اطلاعات این فرم را فقط برای هماهنگی همین جلسه نگه دارد و با من تماس بگیرد.',
    /** Names every recipient (security review M3): Google, Telegram, Resend. */
    privacy: (months: number) =>
      `این سرویس‌ها بخشی از اطلاعات شما را می‌گیرند: گوگل (تقویم و ⁦Meet⁩) نام و ایمیل شما و ایمیل همراهانتان را برای ساختن جلسه و فرستادن دعوت‌نامه؛ تلگرام رزرو شما را با همه‌ی چیزهایی که پر کرده‌اید، از جمله راه‌های تماس و یادداشت، برای تیم ما؛ ⁦Resend⁩، سرویس ایمیل ما، نام و ایمیل شما را اگر ایمیل تأیید بفرستیم. اطلاعات تا ${fa(months)} ماه پس از جلسه نگه داشته و بعد پاک می‌شود.`,
    privacyLink: 'حریم خصوصی',
    next: 'ادامه: بازبینی',
    errorsTitle: 'این موارد را درست کنید',
  },

  errors: {
    name: 'نام و نام خانوادگی را با حروف فارسی یا لاتین بنویسید، بی رقم و نشانی.',
    email: 'یک نشانی ایمیل درست بنویسید، مثل ⁦name@gmail.com⁩',
    emailFake: 'این ایمیل موقت یا نامعتبر است. ایمیلی بنویسید که واقعاً چک می‌کنید؛ دعوت‌نامه‌ی جلسه به همین نشانی می‌رود.',
    guests: 'ایمیل همراهان را درست بنویسید: واقعی، تکراری نه، و غیر از ایمیل خودتان.',
    phone: 'شماره را با کد کشور بنویسید، مثل ⁦+98 912 123 4567⁩',
    whatsapp: 'شماره‌ی واتس‌اپ را با کد کشور بنویسید، یا گزینه‌ی «همان شماره‌ی تلفن» را بزنید.',
    telegram: 'آیدی تلگرام ۵ تا ۳۲ حرف و رقم لاتین است، مثل ⁦username⁩',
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
    notBooked: 'هنوز رزرو نشده',
    barHint: 'یک قدم مانده: تأیید کنید تا جلسه ثبت شود.',
    zoneMismatch: (country: string, zone: string) =>
      `شماره‌ی تلفن شما از ${country} است، ولی ساعت‌ها به وقت ${zone} نشان داده شده‌اند. اگر هنگام جلسه در ${country} هستید، منطقه‌ی زمانی را عوض کنید.`,
    zoneSwitch: (zone: string) => `نمایش به وقت ${zone}`,
    zonePick: 'انتخاب منطقه‌ی زمانی',
    zoneKeep: 'همین درست است',
    b2bKind: 'نوع کسب‌وکار',
    b2bTopic: 'موضوع',
    when: 'زمان',
    zone: 'منطقه‌ی زمانی',
    who: 'نام',
    email: 'ایمیل',
    phone: 'تلفن',
    whatsapp: 'واتس‌اپ',
    telegram: 'تلگرام',
    guests: 'همراهان',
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
    existsTitle: 'برای این ایمیل چند جلسه ثبت شده است',
    exists: 'این ایمیل به سقف جلسه‌های پیش رو رسیده است. برای جلسه‌ی دیگر، یکی را با لینک «لغو یا رزرو دوباره» در دعوت‌نامه‌ی گوگل لغو کنید، یا در تلگرام بنویسید.',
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

  /**
   * در انتظار تأیید فرشاد. Shown instead of Google's frame when own booking is
   * off or the calendar cannot be reached (15 Dec 2026).
   */
  unavailable: {
    title: 'رزرو آنلاین موقتاً در دسترس نیست',
    lead: 'در تلگرام یا واتس‌اپ پیام بدهید تا زمان جلسه را با هم هماهنگ کنیم.',
    telegram: 'پیام در تلگرام',
    whatsapp: 'پیام در واتس‌اپ',
  },

  /** در انتظار تأیید فرشاد. The «remind me on Telegram» button on the pass, in the email and in the .ics. */
  telegram: {
    /** 15 Dec 2026: the checklist step after booking, when the visitor gave a Telegram id. // در انتظار تأیید فرشاد */
    checklistTitle: 'چک‌لیست جلسه را در تلگرام بگیرید',
    checklistFor: (handle: string) => `برای ⁦@${handle}⁩: دکمه را بزنید و در ربات ما «Start» را بفرستید. تلگرام اجازه نمی‌دهد ربات پیش از این به شما پیام بدهد.`,
    button: 'یادآوری در تلگرام',
    hint: 'ربات ما تأیید جلسه را همان‌جا می‌فرستد و یک روز و یک ساعت پیش از جلسه یادآوری می‌کند.',
    emailLine: 'برای یادآوری در تلگرام این لینک را باز کنید و «Start» را بزنید:',
    icsLine: 'یادآوری در تلگرام:',
  },

  // در انتظار تأیید فرشاد
  noscript: 'رزرو در این صفحه به جاوااسکریپت نیاز دارد. بدون آن، در تلگرام یا واتس‌اپ پیام بدهید تا زمان جلسه را هماهنگ کنیم.',
  eventTitle: (ref: string) => `جلسه‌ی مشاوره‌ی VisaRoads · ${ref}`,
} as const;

/**
 * در انتظار تأیید فرشاد. What our bot writes to a guest who pressed «یادآوری
 * در تلگرام» (lib/booking/telegram.ts builds the messages). Plain text: the
 * bot sends no markup.
 */
export const bot = {
  linked: (name: string) => (name ? `${name} عزیز، جلسه‌ی شما ثبت است و یادآوری‌ها در همین گفت‌وگو می‌آید.` : 'جلسه‌ی شما ثبت است و یادآوری‌ها در همین گفت‌وگو می‌آید.'),
  reminder24: 'یادآوری: جلسه‌ی مشاوره‌ی شما یک روز دیگر است.',
  reminder1: 'یادآوری: جلسه‌ی مشاوره‌ی شما تا یک ساعت دیگر شروع می‌شود.',
  date: 'تاریخ',
  time: (time: string, zone: string) => `ساعت ${time} به وقت ${zone}`,
  ref: 'شماره‌ی رزرو',
  meet: 'لینک جلسه',
  meetInInvite: 'لینک Google Meet در دعوت‌نامه‌ی گوگل در ایمیل شماست.',
  prepareTitle: 'برای جلسه آماده کنید:',
  prepareMeet: 'Google Meet را از پیش روی همان دستگاه امتحان کنید و جای آرامی با اینترنت پایدار پیدا کنید.',
  prepareStage: {
    revenue: 'چند عدد اصلی کسب‌وکارتان: درآمد ماهانه، تعداد مشتری و اندازه‌ی تیم.',
    mvp: 'لینک یا دموی محصول و هر عددی که از کاربران یا آزمایش‌ها دارید.',
    idea: 'ایده‌تان در چند خط: چه مشکلی را برای چه کسانی حل می‌کند.',
    none: 'خلاصه‌ای از سابقه‌ی کار، تحصیل و مهارت‌هایتان.',
    investor: 'بازه‌ی سرمایه‌ای که در نظر دارید و برنامه‌ی کلی‌تان.',
    'b2b-advisor': 'معرفی کوتاهی از مجموعه‌تان و نوع پرونده‌هایی که با آن‌ها کار می‌کنید.',
    'b2b-agency': 'معرفی کوتاهی از مجموعه‌تان و نوع پرونده‌هایی که با آن‌ها کار می‌کنید.',
    'b2b-incubator': 'معرفی کوتاهی از برنامه‌تان و کارآفرینانی که با شما هستند.',
    'b2b-company': 'معرفی کوتاهی از شرکت و نقش‌ها یا افرادی که در نظر دارید.',
    'b2b-other': 'معرفی کوتاهی از کسب‌وکارتان و آنچه از همکاری انتظار دارید.',
  } as Record<string, string>,
  prepareRoute: (label: string) => `پرسش‌هایتان درباره‌ی مسیر ${label}، در یک فهرست کوتاه.`,
  prepareUnsure: 'دو یا سه کشوری که به آن‌ها فکر کرده‌اید و پرسش‌هایتان درباره‌ی هر کدام.',
  prepareNoDocs: 'مدرک یا شماره‌ی پاسپورت لازم نیست؛ آن‌ها را در تلگرام نفرستید.',
  remindersNext: 'یک روز و یک ساعت پیش از جلسه همین‌جا یادآوری می‌فرستیم.',
  manage: 'لغو یا تغییر زمان:',
  contact: (telegram: string, whatsapp: string) => `پرسشی دارید؟ تلگرام ${telegram} · واتس‌اپ ${whatsapp}`,
  welcome: 'سلام! این ربات تأیید و یادآوری جلسه‌های مشاوره‌ی VisaRoads را می‌فرستد. برای وصل کردن جلسه‌تان، دکمه‌ی «یادآوری در تلگرام» را در صفحه‌ی تأیید رزرو بزنید.',
  foreign: 'این رزرو به حساب تلگرام دیگری وصل شده است. اگر رزرو مال شماست، به پشتیبانی پیام بدهید.',
  inactive: 'این رزرو دیگر فعال نیست؛ لغو شده یا زمانش گذشته است. برای رزرو تازه:',
  cancelled: 'جلسه‌ی شما لغو شد.',
  rebook: 'برای گرفتن زمان تازه:',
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

/** After booking: get Google Meet ready (15 Dec 2026). // در انتظار تأیید فرشاد */
export const meetApps = {
  title: 'Google Meet را از قبل آماده کنید',
  hint: 'روی گوشی اپ Google Meet لازم است؛ روی کامپیوتر همان مرورگر کافی است.',
  ios: 'آیفون',
  android: 'اندروید',
  web: 'Meet در مرورگر',
};
