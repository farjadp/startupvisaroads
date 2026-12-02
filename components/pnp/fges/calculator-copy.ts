// ============================================================================
// components/pnp/fges/calculator-copy.ts
// Every word of the FGES points calculator, per language. Persian is written
// for the Persian page, not translated line by line.
// ============================================================================
import type { Area, Section } from '@/lib/fges/points';

const en = {
  region: 'Points calculator for the Foreign Graduate Entrepreneur Stream',
  area: 'Where will the business be?',
  areaHelp: 'Urban means inside the Calgary or Edmonton census metropolitan area. The points are the same; the dollar bands are not.',
  areas: { urban: 'Calgary or Edmonton area', regional: 'Anywhere else in Alberta' } as Record<Area, string>,
  names: {
    language: 'Language', education: 'Education', experience: 'Business experience', plan: 'Business plan',
    invest: 'Initial investment', extra: 'Further investment', jobs: 'Jobs created',
  } as Record<Section, string>,
  clb: 'Your weakest language skill (CLB or NCLC)',
  clbHelp: 'Reading, writing, listening and speaking must all reach the level. The lowest one counts.',
  clbOpts: { below: 'Below 5', clb5: 'CLB 5', clb6: 'CLB 6', clb7: 'CLB 7', clb8: 'CLB 8 or higher' },
  degree: 'Your degree from outside Canada',
  degreeHelp: 'Completed in the last 10 years, with an Educational Credential Assessment.',
  degreeOpts: { none: 'None that fits', bachelor: 'Bachelor’s', master: 'Master’s', doctorate: 'Doctorate' },
  recent: 'I finished it in the last 5 years',
  stem: 'It is in science, technology, engineering or maths',
  business: 'It is in business',
  exp: 'Full-time experience owning or managing a business',
  expHelp: 'Work with a business incubator or accelerator counts as equivalent.',
  expOpts: { less: 'Under 6 months', m6: '6 months', under1: 'Over 6 months, under 1 year', y1to2: '1 to 2 years', over2: 'Over 2 years' },
  owner: 'I owned the business',
  plan: 'A business plan with projected financials',
  planHelp: 'Mandatory. The grid lists 40 points for it, and Alberta checks the plan when it assesses you.',
  planOpts: { yes: 'Ready', no: 'Not yet' },
  invest: 'Money you put in during the first 12 months',
  investHelp: 'Your own or your spouse’s equity, or a recognised Canadian bank, venture capital or angel firm.',
  investOpts: {
    urban: ['Less than $100,000', '$100,000', '$100,001–150,000', '$150,001–200,000', 'Over $200,000'],
    regional: ['Less than $50,000', '$50,000', '$50,001–100,000', '$100,001–150,000', 'Over $150,000'],
  },
  extra: 'More investment after launch (optional)',
  extraOpts: {
    urban: ['None', '$100,000–150,000', '$150,001–200,000', '$200,001–250,000', 'Over $250,000'],
    regional: ['None', '$50,000–100,000', '$100,001–150,000', '$150,001–200,000', 'Over $200,000'],
  },
  jobs: 'New jobs for citizens or permanent residents (optional)',
  jobsHelp: 'Not for relatives, and each job must last at least 6 months.',
  jobsOpts: ['None', '1 job', '2 jobs', '3 or more'],
  total: 'Your total on Alberta’s grid',
  of: 'of 200',
  answered: (n: string, t: string) => `${n} of ${t} sections answered`,
  minimum: (n: string) => `A file that only just meets every minimum adds up to ${n}.`,
  facts: 'What you have',
  promises: 'What you promise',
  promiseWarning: (n: string) =>
    `${n} of these points come from investment or hiring you have not done yet. Alberta writes them into your Business Performance Agreement, a legal agreement. Only claim what you can deliver.`,
  hintsTitle: 'What would raise your score',
  hintsEmpty: 'Answer the questions and the next step up in each section appears here.',
  hintsDone: 'Every section you can still change is at its maximum.',
  hintPromise: 'becomes a commitment',
  hintText: { language: 'The next CLB level in all four skills', experience: 'More time running a business before you apply', plan: 'A finished plan with projected financials', invest: 'The next initial investment band', extra: 'The next band of further investment', jobs: 'One more job' } as Partial<Record<Section, string>>,
  belowMinimum: 'Under a mandatory minimum, so the total does not matter yet:',
  belowShort: 'Below a minimum:',
  disclaimer:
    'This is arithmetic on a public table, not a prediction. Alberta publishes no cut-off or lowest invited score for this stream, verifies every point itself, and guarantees nothing at any total. Nothing you choose here is saved or sent.',
  reset: 'Start over',
  cta: 'Compare this route with others',
  ctaSecondary: 'Talk to us about the business',
};

type Copy = typeof en;

const fa: Copy = {
  region: 'ماشین‌حساب امتیاز مسیر کارآفرین فارغ‌التحصیل خارجی آلبرتا',
  area: 'کسب‌وکار کجا خواهد بود؟',
  areaHelp: '«شهری» یعنی داخل محدوده‌ی کلان‌شهری کلگری یا ادمونتون. امتیازها یکی است، مبلغ‌ها نه.',
  areas: { urban: 'محدوده‌ی کلگری یا ادمونتون', regional: 'بقیه‌ی آلبرتا' },
  names: {
    language: 'زبان', education: 'تحصیلات', experience: 'سابقه‌ی کسب‌وکار', plan: 'بیزینس‌پلن',
    invest: 'سرمایه‌گذاری اولیه', extra: 'سرمایه‌گذاری بعدی', jobs: 'شغل‌های جدید',
  },
  clb: 'ضعیف‌ترین مهارت زبانتان (CLB یا NCLC)',
  clbHelp: 'خواندن، نوشتن، شنیدن و صحبت کردن باید همه به آن سطح برسند؛ پایین‌ترین نمره حساب می‌شود.',
  clbOpts: { below: 'زیر ۵', clb5: 'CLB 5', clb6: 'CLB 6', clb7: 'CLB 7', clb8: 'CLB 8 یا بالاتر' },
  degree: 'مدرک دانشگاهی‌تان از خارج از کانادا',
  degreeHelp: 'در ده سال اخیر تمام شده باشد و ارزیابی مدرک (ECA) داشته باشد.',
  degreeOpts: { none: 'چنین مدرکی ندارم', bachelor: 'کارشناسی', master: 'کارشناسی ارشد', doctorate: 'دکتری' },
  recent: 'در پنج سال اخیر تمامش کرده‌ام',
  stem: 'رشته‌ام علوم، فناوری، مهندسی یا ریاضی است',
  business: 'رشته‌ام بازرگانی یا مدیریت کسب‌وکار است',
  exp: 'سابقه‌ی تمام‌وقت مالکیت یا مدیریت کسب‌وکار',
  expHelp: 'کار در مرکز رشد یا شتاب‌دهنده هم معادل آن حساب می‌شود.',
  expOpts: { less: 'کمتر از ۶ ماه', m6: '۶ ماه', under1: 'بیش از ۶ ماه تا زیر یک سال', y1to2: '۱ تا ۲ سال', over2: 'بیش از ۲ سال' },
  owner: 'مالک کسب‌وکار بوده‌ام',
  plan: 'بیزینس‌پلن با پیش‌بینی مالی',
  planHelp: 'اجباری است. جدول برایش ۴۰ امتیاز گذاشته و آلبرتا موقع ارزیابی خودِ پلن را می‌سنجد.',
  planOpts: { yes: 'آماده است', no: 'هنوز نه' },
  invest: 'پولی که در ۱۲ ماه اول وارد کسب‌وکار می‌کنید',
  investHelp: 'از سرمایه‌ی خودتان یا همسرتان، یا از بانک، صندوق خطرپذیر یا سرمایه‌گذار فرشته‌ی شناخته‌شده در کانادا.',
  investOpts: {
    urban: ['کمتر از ۱۰۰ هزار دلار', '۱۰۰ هزار دلار', 'بالای ۱۰۰ تا ۱۵۰ هزار', 'بالای ۱۵۰ تا ۲۰۰ هزار', 'بیش از ۲۰۰ هزار'],
    regional: ['کمتر از ۵۰ هزار دلار', '۵۰ هزار دلار', 'بالای ۵۰ تا ۱۰۰ هزار', 'بالای ۱۰۰ تا ۱۵۰ هزار', 'بیش از ۱۵۰ هزار'],
  },
  extra: 'سرمایه‌گذاری بیشتر بعد از شروع کار (اختیاری)',
  extraOpts: {
    urban: ['هیچ', '۱۰۰ تا ۱۵۰ هزار دلار', 'بالای ۱۵۰ تا ۲۰۰ هزار', 'بالای ۲۰۰ تا ۲۵۰ هزار', 'بیش از ۲۵۰ هزار'],
    regional: ['هیچ', '۵۰ تا ۱۰۰ هزار دلار', 'بالای ۱۰۰ تا ۱۵۰ هزار', 'بالای ۱۵۰ تا ۲۰۰ هزار', 'بیش از ۲۰۰ هزار'],
  },
  jobs: 'شغل جدید برای شهروند یا مقیم دائم (اختیاری)',
  jobsHelp: 'برای بستگان حساب نمی‌شود و هر شغل باید دست‌کم ۶ ماه دوام داشته باشد.',
  jobsOpts: ['هیچ', '۱ شغل', '۲ شغل', '۳ شغل یا بیشتر'],
  total: 'جمع شما در جدول آلبرتا',
  of: 'از ۲۰۰',
  answered: (n, t) => `${n} بخش از ${t} بخش پاسخ داده شده`,
  minimum: (n) => `پرونده‌ای که همه‌ی حداقل‌ها را لب‌به‌لب دارد، ${n} امتیاز می‌گیرد.`,
  facts: 'آنچه دارید',
  promises: 'آنچه قول می‌دهید',
  promiseWarning: (n) =>
    `${n} امتیاز از این جمع بابت سرمایه‌گذاری یا استخدامی است که هنوز انجام نشده. آلبرتا این قول‌ها را در توافق‌نامه‌ی عملکرد کسب‌وکار می‌نویسد که سندی حقوقی است. فقط چیزی را بزنید که از پسش برمی‌آیید.`,
  hintsTitle: 'چه چیزی امتیازتان را بالا می‌برد',
  hintsEmpty: 'به سؤال‌ها جواب بدهید تا قدم بعدی هر بخش اینجا بیاید.',
  hintsDone: 'همه‌ی بخش‌هایی که هنوز می‌شود تغییرشان داد، به سقف رسیده‌اند.',
  hintPromise: 'تعهد می‌شود',
  hintText: { language: 'یک سطح CLB بالاتر در هر چهار مهارت', experience: 'سابقه‌ی بیشتر در اداره‌ی کسب‌وکار پیش از اقدام', plan: 'بیزینس‌پلن کامل با پیش‌بینی مالی', invest: 'پله‌ی بعدی سرمایه‌گذاری اولیه', extra: 'پله‌ی بعدی سرمایه‌گذاری پس از شروع', jobs: 'یک شغل بیشتر' },
  belowMinimum: 'زیر حداقل اجباری، پس جمع امتیاز فعلاً مهم نیست:',
  belowShort: 'زیر حداقل:',
  disclaimer:
    'این فقط جمع زدن از روی جدولی عمومی است، نه پیش‌بینی. آلبرتا برای این مسیر نه حد نصابی اعلام کرده و نه پایین‌ترین امتیاز دعوت‌شده را؛ هر امتیاز را خودش راستی‌آزمایی می‌کند و هیچ جمعی دعوت را تضمین نمی‌کند. انتخاب‌های شما نه ذخیره می‌شود و نه جایی می‌رود.',
  reset: 'از اول',
  cta: 'این مسیر را با بقیه مقایسه کنید',
  ctaSecondary: 'درباره‌ی کسب‌وکارتان حرف بزنیم',
};

export const COPY = { en, fa };
