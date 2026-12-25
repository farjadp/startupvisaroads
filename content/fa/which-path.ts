// ============================================================================
// content/fa/which-path.ts
// Copy for the /fa/which-path assessment. Question ids and option values
// must match QuizAnswers in lib/fa/path-quiz.ts — the component maps them
// 1:1 and the compiler checks it.
// ============================================================================
import type { QuizAnswers } from '@/lib/fa/path-quiz';
import { TELEGRAM_URL } from './home';
import type { Persona, Priority, QuestionId } from '@/lib/fa/route-finder';

export type Question<K extends keyof QuizAnswers = keyof QuizAnswers> = {
  id: K;
  title: string;
  hint?: string;
  options: { value: QuizAnswers[K]; label: string; detail?: string }[];
};

export const meta = {
  path: '/which-path',
  title: 'کدام مسیر مهاجرت برای من مناسب است؟ — ارزیابی رایگان ۳ دقیقه‌ای',
  description:
    'هفت سؤال درباره‌ی تیم، کسب‌وکار، زبان، سرمایه، سابقه و زمان‌بندی شما، و یک مسیر پیشنهادی با دلیلش. به‌همراه اطلس ۲۳ مسیر در ۱۵ کشور: از فنلاند، اسپانیا، بلغارستان و بلژیک تا استان‌های کانادا، ترکیه، انگلیس، استرالیا و شیلی.',
  keywords: ['کدام مسیر مهاجرت', 'ارزیابی رایگان مهاجرت', 'تست واجد شرایط بودن مهاجرت', 'ویزای استارتاپ یا PNP', 'ارزیابی مهاجرت کارآفرینی'],
};

export const intro = {
  eyebrow: 'رایگان · ۷ سؤال · ۳ دقیقه',
  headline: (countries: string) => `از ${countries} کشور، کدام برای شما منطقی است؟`,
  sub: 'هفت سؤال، سه دقیقه. جواب یک مسیر است با دلیلش، و گاهی «هنوز زود است» — که آن هم جواب است.',
  privacy: 'پاسخ‌ها فقط برای محاسبه‌ی نتیجه به کار می‌روند و تا خودتان نخواهید، جایی فرستاده نمی‌شوند.',
  stats: { countries: 'کشور', routes: 'مسیر با راهنمای فارسی', open: 'همین حالا باز' },
};

export const questions: Question[] = [
  {
    id: 'goal',
    title: 'هدف اصلی شما از مهاجرت چیست؟',
    options: [
      { value: 'residency', label: 'اقامت دائم برای خودم و خانواده', detail: 'کسب‌وکار وسیله است، نه هدف' },
      { value: 'growth', label: 'رشد کسب‌وکارم در بازار جهانی', detail: 'اقامت نتیجه‌ی جانبی است' },
      { value: 'family', label: 'آینده‌ی تحصیلی و زندگی فرزندان', detail: 'زمان و ثبات مهم‌تر از سرعت' },
    ],
  },
  {
    id: 'team',
    title: 'تنها هستید یا هم‌بنیان‌گذار دارید؟',
    hint: 'فنلاند دست‌کم دو بنیان‌گذار می‌خواهد؛ دانمارک و استونی بنیان‌گذار تنها را می‌پذیرند.',
    options: [
      { value: 'solo', label: 'تنها هستم' },
      { value: 'team', label: 'یک یا چند هم‌بنیان‌گذار جدی دارم', detail: 'با نقش واقعی و قصد مهاجرت' },
    ],
  },
  {
    id: 'business',
    title: 'وضعیت کسب‌وکار شما امروز چیست؟',
    hint: 'صادقانه — کمیته‌ی سازمان تأییدشده هم همین را می‌پرسد.',
    options: [
      { value: 'none', label: 'کسب‌وکاری ندارم', detail: 'کارمند، متخصص یا پژوهشگر هستم' },
      { value: 'idea', label: 'ایده دارم، هنوز محصولی نساخته‌ام' },
      { value: 'mvp', label: 'محصول اولیه (MVP) و اولین کاربران را دارم' },
      { value: 'revenue', label: 'کسب‌وکار فعال با درآمد دارم' },
    ],
  },
  {
    id: 'language',
    title: 'سطح انگلیسی شما در حال حاضر؟',
    hint: 'معادل تقریبی IELTS General در هر مهارت.',
    options: [
      { value: 'low', label: 'زیر ۵ — یا هنوز آزمون نداده‌ام و مطمئن نیستم', detail: 'زیر CLB 5' },
      { value: 'mid', label: 'بین ۵ تا ۶.۵', detail: 'CLB 5 تا 7' },
      { value: 'high', label: '۷ و بالاتر', detail: 'بالای CLB 7' },
    ],
  },
  {
    id: 'capital',
    title: 'سرمایه‌ی قابل انتقال شما — جدا از پول زندگی — چقدر است؟',
    hint: 'به دلار کانادا. «قابل انتقال» یعنی بتوانید منشأ آن را اثبات کنید و از مسیر قانونی منتقل کنید.',
    options: [
      { value: 'under50', label: 'زیر ۵۰ هزار' },
      { value: '50to200', label: '۵۰ تا ۲۰۰ هزار' },
      { value: '200to500', label: '۲۰۰ تا ۵۰۰ هزار' },
      { value: 'over500', label: 'بیش از ۵۰۰ هزار' },
    ],
  },
  {
    id: 'background',
    title: 'کدام توصیف به شما نزدیک‌تر است؟',
    options: [
      { value: 'research', label: 'پژوهشگر یا متخصص با مقاله، ثبت اختراع یا سابقه‌ی دانشگاهی', detail: 'کارشناسی ارشد یا دکتری' },
      { value: 'professional', label: 'متخصص یا مدیر با سابقه‌ی کاری مشخص', detail: 'دست‌کم ۳ سال در یک حوزه' },
      { value: 'none', label: 'هیچ‌کدام دقیقاً من نیست' },
    ],
  },
  {
    id: 'horizon',
    title: 'در چه بازه‌ای می‌خواهید در مقصد باشید؟',
    hint: 'واقع‌بینانه. مسیرهای واقعی همه چندساله‌اند.',
    options: [
      { value: 'urgent', label: 'کمتر از یک سال', detail: 'هر مسیری که سریع‌تر باشد' },
      { value: 'medium', label: 'یک تا سه سال' },
      { value: 'long', label: 'بیش از سه سال', detail: 'برنامه‌ریزی بلندمدت' },
    ],
  },
];

export const ui = {
  back: 'قبلی',
  next: 'بعدی',
  finish: 'نتیجه را ببینید',
  stepOf: (n: number, total: number) => `سؤال ${n} از ${total}`,
  resultLabel: 'مسیر پیشنهادی',
  readMore: 'راهنمای کامل این مسیر',
  restart: 'ارزیابی دوباره',
  nearby: 'اگر این یکی نشد، این‌ها هم به وضعیت شما نزدیک‌اند',
  disclaimer: 'این ارزیابی جایگزین مشاوره‌ی حقوقی نیست. تصمیم نهایی درباره‌ی هر پرونده با وکیل یا مشاور رسمی مهاجرت است.',
  lead: {
    // Rewritten 15 Dec 2026 (Farjad: the old one read as machine-written).
    heading: 'نتیجه را با ما مرور کنید',
    body: 'اسم و ایمیل یا تلگرامتان را بگذارید. خودمان جواب‌هایتان را می‌خوانیم و تا دو روز کاری رک می‌گوییم کدام مسیر برای شما جدی‌تر است.',
    steps: ['جواب‌هایتان به دست ما می‌رسد', 'یک منتور نقشه‌تان را می‌خواند', 'تا دو روز کاری خبرتان می‌کنیم'],
    name: 'نام',
    email: 'ایمیل',
    telegram: 'آیدی تلگرام (اختیاری)',
    submit: 'ارسال برای بررسی',
    sending: 'در حال ارسال…',
    done: 'دریافت شد. ظرف دو روز کاری برمی‌گردیم.',
    error: 'ارسال نشد. می‌توانید مستقیم در تلگرام پیام بدهید.',
    telegramCta: 'یا همین حالا در تلگرام بپرسید',
    telegramUrl: TELEGRAM_URL,
  },
};

// ============================================================================
// Website v2 route finder (template 07, rebuilt 14 Dec 2026 on the app's
// engine, lib/fa/route-finder.ts). Used only with NEXT_PUBLIC_SITE_V2 on;
// everything above stays the live v1 page. Option keys are typed against
// the finder's own ids, so a missing label fails the build.
//
// // awaiting Farjad's approval: every string in `finder` is new copy, except
// the ones marked «live» (reused from above or from the app's approved
// Persian messages, mobile/src/i18n/messages/fa.ts).
// ============================================================================

type FinderQuestion = { title: string; hint?: string; options: Record<string, { label: string; detail?: string }> };

const usd = (s: string) => `${s} USD`;
const MONEY_LABELS = ['زیر ۱۰ هزار', '۱۰ تا ۳۰ هزار', '۳۰ تا ۷۵ هزار', '۷۵ تا ۱۵۰ هزار', '۱۵۰ تا ۳۰۰ هزار', '۳۰۰ تا ۷۵۰ هزار', 'بیش از ۷۵۰ هزار'];
const moneyOptions = (labels: string[]) => Object.fromEntries(labels.map((l, i) => [`b${i}`, { label: usd(l) }]));

export const finder = {
  // The title stays the live one (meta.title): the finder still takes about three minutes.
  // awaiting Farjad's approval: the description («هفت سؤال» is no longer true).
  meta: {
    title: meta.title,
    description: (countries: number, atlasRoutes: number) =>
      `چند سؤال کوتاه درباره‌ی پاسپورت، خانواده، زبان، پول و سابقه‌ی شما، و مقایسه‌ی پاسخ‌ها با شرط‌های منتشرشده‌ی مسیرهای ${toFa(countries)} کشور: کدام مسیرها به شما نزدیک‌ترند، کدام بسته‌اند و چرا، و یک کار که بیشترین فرق را می‌گذارد. به‌همراه اطلس ${toFa(atlasRoutes)} مسیر.`,
  },
  // awaiting Farjad's approval
  eyebrow: 'رایگان · سه مرحله · بدون ثبت‌نام',
  sub: 'اول بگویید امروز بیشتر کدامید؛ بعد چند سؤال کوتاه می‌آید که جوابش را می‌دانید. نتیجه، مسیرهایی است که با شرط‌های منتشرشده‌شان بیشترین همخوانی را دارید، به‌همراه مسیرهایی که برایتان بسته است و دلیلش.',
  // The same set as the h1 (lib/fa/route-finder finderStats): every route the finder knows, and those open now.
  stats: (routes: number, countries: number, open: number) => `${toFa(routes)} مسیر در ${toFa(countries)} کشور سنجیده می‌شود · ${toFa(open)} ${intro.stats.open}`,
  paneLabel: 'ارزیابی رایگان مسیر', // live (assessmentLabels.paneLabel)
  stageOf: (stage: number) => `مرحله‌ی ${toFa(stage)} از ۳`,
  stepOf: (n: number, total: number) => `سؤال ${toFa(n)} از ${toFa(total)}`,
  skip: 'ترجیح می‌دهم نگویم', // live (app: pathfinder.skip)
  skipped: 'بی‌پاسخ',
  persona: {
    title: 'امروز بیشتر کدامید؟',
    hint: 'یکی را انتخاب کنید؛ سؤال‌های بعدی بر همین اساس عوض می‌شوند.',
    options: {
      founder: { label: 'بنیان‌گذارم؛ کسب‌وکار یا ایده‌ای دارم', detail: 'ویزای استارتاپ و مسیرهای کارآفرینی' },
      professional: { label: 'متخصص یا مدیرم و سابقه‌ی کار دارم', detail: 'مسیرهای امتیازی و کار تخصصی' },
      researcher: { label: 'پژوهشگر یا متخصصی‌ام که کارش منتشر شده', detail: 'مقاله، استناد، ثبت اختراع یا جایزه' },
      student: { label: 'می‌خواهم درس بخوانم', detail: 'اقامت تحصیلی' },
      investor: { label: 'سرمایه‌ای دارم که می‌خواهم در کسب‌وکار بگذارم', detail: 'مسیرهای سرمایه‌گذاری و کارآفرینی' },
    } satisfies Record<Persona, { label: string; detail?: string }>,
  },
  questions: {
    citizenship: {
      title: 'چه پاسپورتی دارید؟',
      hint: 'بعضی مسیرها به روی پاسپورت ایرانی بسته‌اند. اگر پاسپورت دیگری هم دارید، آن را انتخاب کنید.',
      options: {
        ir: { label: 'فقط پاسپورت ایران' },
        eu: { label: 'پاسپورت یکی از کشورهای اتحادیه‌ی اروپا هم دارم' },
        other: { label: 'پاسپورت کشور دیگری هم دارم', detail: 'مثلاً ترکیه یا کانادا' },
      },
    },
    household: {
      title: 'چه کسانی با شما می‌آیند؟',
      hint: 'پولی که باید نشان بدهید معمولاً با تعداد همراهان بیشتر می‌شود.',
      options: {
        solo: { label: 'تنها می‌روم' },
        spouse: { label: 'با همسر' },
        spouse1: { label: 'با همسر و یک فرزند' },
        spouse2: { label: 'با همسر و دو فرزند' },
        spouse3: { label: 'با همسر و سه فرزند یا بیشتر' },
        parent1: { label: 'با یک فرزند، بدون همسر' },
        parent2: { label: 'با دو فرزند یا بیشتر، بدون همسر' },
      },
    },
    english: {
      title: 'پایین‌ترین نمره‌ی آیلتس شما در چهار مهارت چند است؟',
      hint: 'نمره‌ی کلی کافی نیست؛ بیشتر برنامه‌ها حداقل هر مهارت را جدا می‌سنجند. معیار، IELTS General است.',
      options: {
        u5: { label: 'زیر ۵' },
        i5: { label: '۵' },
        i55: { label: '۵٫۵' },
        i6: { label: '۶' },
        i65: { label: '۶٫۵' },
        i7: { label: '۷ یا بالاتر' },
        none: { label: 'هنوز آزمون نداده‌ام', detail: 'زبان در نتیجه سنجیده نمی‌شود' },
      },
    },
    age: {
      title: 'چند سال دارید؟',
      options: {
        u25: { label: 'زیر ۲۵' },
        a25: { label: '۲۵ تا ۲۹' },
        a30: { label: '۳۰ تا ۳۴' },
        a35: { label: '۳۵ تا ۳۹' },
        a40: { label: '۴۰ تا ۴۴' },
        a45: { label: '۴۵ تا ۴۹' },
        a50: { label: '۵۰ یا بیشتر' },
      },
    },
    degree: {
      title: 'بالاترین مدرک تحصیلی شما چیست؟',
      options: {
        none: { label: 'دیپلم ندارم' },
        secondary: { label: 'دیپلم' },
        bachelor: { label: 'کارشناسی' },
        master: { label: 'کارشناسی ارشد' },
        phd: { label: 'دکتری' },
      },
    },
    work: {
      title: 'چند سال سابقه‌ی کار تمام‌وقت دارید؟',
      hint: 'سال‌هایی که کسب‌وکار خودتان را اداره کرده‌اید هم حساب است.',
      options: {
        w0: { label: 'کمتر از یک سال' },
        w1: { label: '۱ تا ۲ سال' },
        w3: { label: '۳ تا ۴ سال' },
        w5: { label: '۵ تا ۹ سال' },
        w10: { label: '۱۰ سال یا بیشتر' },
      },
    },
    jobOffer: {
      title: 'پیشنهاد کار کتبی از کارفرمایی در کشور مقصد دارید؟',
      options: { yes: { label: 'بله' }, no: { label: 'نه' } },
    },
    admission: {
      title: 'نامه‌ی پذیرش از دانشگاه یا مؤسسه‌ی مقصد دارید؟',
      options: { yes: { label: 'بله، پذیرش گرفته‌ام' }, no: { label: 'هنوز نه' } },
    },
    business: {
      title: 'کسب‌وکارتان امروز کجاست؟',
      hint: 'با چیزی جواب بدهید که بشود نشانش داد؛ کمیته‌ها هم همین را می‌خواهند. درآمد به دلار آمریکاست.',
      options: {
        idea: { label: 'ایده دارم، هنوز محصولی نساخته‌ام' },
        mvp: { label: 'محصول اولیه دارم، ولی هنوز مشتری پولی نه' },
        r0: { label: usd('درآمد ۱۲ ماه گذشته زیر ۵۰ هزار'), detail: 'مشتری پولی دارم' },
        r50: { label: usd('درآمد ۱۲ ماه گذشته ۵۰ تا ۳۰۰ هزار'), detail: 'مشتری پولی دارم' },
        r300: { label: usd('درآمد ۱۲ ماه گذشته ۳۰۰ هزار تا یک میلیون'), detail: 'مشتری پولی دارم' },
        r1m: { label: usd('درآمد ۱۲ ماه گذشته بیش از یک میلیون'), detail: 'مشتری پولی دارم' },
      },
    },
    team: {
      title: 'چند بنیان‌گذار هستید؟',
      hint: 'بعضی برنامه‌ها حداقل یا حداکثر تعداد بنیان‌گذار دارند.',
      options: { solo: { label: 'فقط خودم' }, two: { label: 'دو نفر' }, three: { label: 'سه نفر یا بیشتر' } },
    },
    liquid: {
      title: 'چقدر پول نقد و پس‌انداز در دسترس دارید؟',
      hint: 'پولی که بتوانید با صورت‌حساب بانکی نشانش بدهید، جدا از چیزی که در کسب‌وکار می‌گذارید.',
      options: moneyOptions(MONEY_LABELS),
    },
    investment: {
      title: 'چقدر می‌توانید در خودِ کسب‌وکار سرمایه بگذارید؟',
      hint: 'جدا از پول زندگی.',
      options: moneyOptions(MONEY_LABELS),
    },
    netWorth: {
      title: 'دارایی خالص شما چقدر است؟',
      hint: 'همه‌ی دارایی‌ها، از ملک و پس‌انداز تا سهم شرکت، منهای بدهی‌ها. مسیرهای کارآفرینی استان‌های کانادا این عدد را می‌سنجند.',
      options: moneyOptions(['زیر ۷۵ هزار', '۷۵ تا ۱۵۰ هزار', '۱۵۰ تا ۳۰۰ هزار', '۳۰۰ تا ۶۰۰ هزار', '۶۰۰ هزار تا یک میلیون', 'بیش از یک میلیون']),
    },
    signals: {
      title: 'چند مورد از این نشانه‌ها در کار شما هست؟',
      hint: 'مقاله‌ی منتشرشده، استناد دیگران به کارتان، ثبت اختراع، جایزه، پوشش رسانه‌ای، داوری کار دیگران، حقوق بالا در رشته‌تان، عضویت در انجمنی که گزینشی عضو می‌گیرد.',
      options: { s0: { label: 'هیچ‌کدام' }, s1: { label: 'یک یا دو مورد' }, s3: { label: 'سه یا چهار مورد' }, s5: { label: 'پنج مورد یا بیشتر' } },
    },
  } satisfies Record<QuestionId, FinderQuestion>,
  priority: {
    title: 'اگر چند مسیر هم‌تراز شدند، کدام برایتان مهم‌تر است؟',
    hint: 'این فقط ترتیب مسیرهای هم‌امتیاز را عوض می‌کند، نه خود نتیجه را.',
    options: {
      speed: { label: 'زودتر رسیدن به اقامت دائم' },
      cost: { label: 'هزینه‌ی دولتی کمتر برای درخواست' },
      euPassport: { label: 'رسیدن به پاسپورت اروپایی' },
    } satisfies Record<Priority, { label: string }>,
  },
  /** Short names for the ledger chips and the lever sentence. */
  short: {
    persona: 'وضعیت',
    citizenship: 'پاسپورت',
    household: 'همراهان',
    english: 'آیلتس',
    age: 'سن',
    degree: 'مدرک',
    work: 'سابقه',
    jobOffer: 'پیشنهاد کار',
    admission: 'پذیرش',
    business: 'کسب‌وکار',
    team: 'تیم',
    liquid: 'پول نقد',
    investment: 'سرمایه',
    netWorth: 'دارایی خالص',
    signals: 'نشانه‌ها',
    priority: 'اولویت',
  } satisfies Record<QuestionId | 'persona' | 'priority', string>,
  lever: {
    heading: 'اگر فقط یک کار بکنید',
    what: {
      english: 'پایین‌ترین نمره‌ی آیلتس',
      liquid: 'پول نقد در دسترس',
      investment: 'سرمایه برای کسب‌وکار',
      business: 'وضعیت کسب‌وکار',
    } as Partial<Record<QuestionId, string>>,
    sentence: (what: string, from: string, to: string) => `${what} را از «${from}» به «${to}» برسانید.`,
    effect: (improved: number, opened: number) =>
      `با همین یک تغییر، ${toFa(improved)} مسیر به شرط‌هایش نزدیک‌تر می‌شود${opened ? `، و در ${toFa(opened)} مسیر دیگر هیچ شرطِ سنجیده‌شده‌ای «هنوز نه» نمی‌ماند` : ''}.`,
    among: (names: string) => `از جمله: ${names}.`,
    how: 'این را با اجرای دوباره‌ی همان محاسبه برای یک پله بالاتر در هر پاسخ پیدا کرده‌ایم، نه با حدس.',
    none: 'با پاسخ‌های فعلی، یک پله بالاتر در زبان، پول یا کسب‌وکار هیچ مسیری را جابه‌جا نمی‌کند.',
    newRoute: 'تازه سنجیدنی',
  },
  result: {
    badge: 'نتیجه بر پایه‌ی شرط‌های منتشرشده',
    heading: 'نزدیک‌ترین مسیرها به شرایط شما',
    lead: 'هر درصد یعنی چه سهمی از شرط‌های منتشرشده‌ی آن مسیر را، تا جایی که این‌جا سنجیدنی است، دارید. شانس قبولی نیست.',
    pct: (pct: number) => `${toFa(pct)}٪`,
    matchLine: 'همخوانی با شرط‌های منتشرشده · نه شانس قبولی', // live (app: matchLine, «مطابقت» → «همخوانی»)
    coverage: (n: number, total: number) => `بر پایه‌ی ${toFa(n)} از ${toFa(total)} شرط`,
    thin: (met: number, n: number) => `${toFa(met)} از ${toFa(n)} شرطِ سنجیدنی را دارید`, // live (app: thinMet)
    unchecked: (n: number) => `${toFa(n)} شرط این‌جا سنجیده نمی‌شود`, // live (app: unchecked)
    thinNote: 'شرایط کمی از پیش سنجیدنی است', // live (app: thin)
    thinAll: (agency: string) => `همه‌ی پیش‌شرط‌هایی را که از این‌جا سنجیده می‌شود دارید · بقیه را ${agency} بررسی می‌کند`,
    thinSome: (met: number, n: number, agency: string) => `${toFa(met)} از ${toFa(n)} پیش‌شرطِ سنجیدنی را دارید · بقیه را ${agency} بررسی می‌کند`,
    // The authority is named in full in the line above the rows; the chip stays short.
    judged: 'تصمیم با مرجع رسمی',
    notAsked: 'این‌جا پرسیده نشد',
    noGuide: 'راهنمای فارسی ندارد',
    source: 'منبع رسمی',
    others: 'مسیرهای دیگری که به شما نزدیک‌اند',
    othersLead: 'از خانواده‌های دیگر؛ هیچ پیش‌شرطِ سنجیده‌شده‌ای در این‌ها «هنوز نه» نیست.',
    signalsClosed: (names: string) =>
      `مسیرهایی که در داده‌های ما به مقاله، استناد، ثبت اختراع و جایزه امتیاز می‌دهند (${names}) همه با پاسپورت شما بسته‌اند. پس پاسخ شما درباره‌ی این نشانه‌ها در این نتیجه اثری نداشت؛ مسیرهای زیر بر پایه‌ی مدرک، زبان و سابقه‌تان سنجیده شده‌اند.`,
    states: { met: 'دارید', close: 'نزدیک', 'not-yet': 'هنوز نه', unscored: 'این‌جا سنجیده نمی‌شود' },
    rows: (n: number) => `همه‌ی شرط‌ها (${toFa(n)})`,
    means: {
      household: (size: number) => `پول لازم برای خانواده‌ی ${toFa(size)} نفره، از رقم‌های خود برنامه حساب شد.`,
      'single-only': 'این برنامه رقم پول را برای یک نفر منتشر کرده؛ سهم همراهان را در منبع رسمی ببینید.',
    },
    guide: 'راهنمای فارسی این مسیر',
    rank: (n: number) => `${toFa(n)}`,
    nothing: 'پاسخ‌ها برای مقایسه‌ی هیچ مسیری کافی نیست. به چند سؤال دیگر پاسخ دهید.', // live (app: nothingScored)
    more: (n: number) => `${toFa(n)} مسیر دیگر هم سنجیده شد؛ در اطلس پایین همین صفحه همه را می‌بینید.`,
    fx: (date: string) => `مبلغ‌های غیردلاری با نرخ مرجع بانک مرکزی اروپا در ${date} به دلار تبدیل شده‌اند.`,
    book: 'رزرو جلسه‌ی رایگان برای بررسی این نتیجه',
  },
  closed: {
    heading: 'فعلاً برای شما باز نیست', // live (app: notOpen)
    why: { paused: 'متوقف', closed: 'بسته', blocked: 'بسته برای پاسپورت شما', 'not-needed': 'لازم ندارید', team: 'شرط تیم' },
    notNeeded: 'با پاسپورت اتحادیه‌ی اروپا برای زندگی و کار در این کشور به این اقامت نیاز ندارید.',
    teamMin: (min: number, n: number) => `این برنامه دست‌کم ${toFa(min)} بنیان‌گذار می‌خواهد؛ شما گفتید ${toFa(n)} نفرید.`,
    teamMax: (max: number) => `این برنامه حداکثر ${toFa(max)} بنیان‌گذار می‌پذیرد.`,
  },
  ledger: {
    head: 'پاسخ‌های شما', // live
    count: (n: number, total: number) => `${toFa(n)} از ${toFa(total)} پاسخ`,
    empty: 'پاسخ‌هایتان این‌جا جمع می‌شوند.', // live
    chip: (q: string, a: string) => `${q}: ${a}. تغییر پاسخ`,
  },
  caption: 'مسیرتان را با چند پاسخ روشن کنید',
  privacyLead: 'با ارسال، نام، راه تماس، پاسخ‌ها و نتیجه‌ی شما برای تیم VisaRoads فرستاده می‌شود.',
  // Labels of the tabbed atlas / compare / checker block (15 Dec 2026).
  tabs: {
    atlas: 'اطلس مسیرها',
    atlasHint: 'همه‌ی مقصدها در یک نگاه',
    compare: 'جدول مقایسه',
    compareHint: 'شرط‌ها کنار هم',
    calc: 'سنجش آستانه‌ها',
    calcHint: 'با چند انتخاب ساده',
  },
  next: {
    heading: 'ادامه‌ی مسیر',
    note: 'برای مقایسه‌ی دقیق‌تر',
    items: [
      { n: '۰۱', title: 'اطلس مقصدها', body: 'همه‌ی مقصدها و این‌که هر مسیر امروز باز است یا نه.', cta: 'دیدن اطلس', href: '/destinations' },
      { n: '۰۲', title: 'مقایسه‌ی مسیرها', body: 'مسیرها را کنار هم ببینید و بر پایه‌ی سرمایه و زمان مرتب کنید.', cta: 'رفتن به مقایسه', href: '#compare-heading' },
      { n: '۰۳', title: 'بررسی آستانه‌های مالی', body: 'ببینید آستانه‌های مالی کدام مسیر با وضعیت شما می‌خواند.', cta: 'رفتن به آستانه‌ها', href: '#calc-heading' },
    ],
  },
};

function toFa(n: number): string {
  return String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
}

/** One stage-2 question's copy, read by id (option keys are checked above with `satisfies`). */
export const finderQuestion = (q: QuestionId): FinderQuestion => finder.questions[q];
