// ============================================================================
// content/fa/usa-o-1a-eb-1a-niw.ts
// «O-1A یا EB-1A یا NIW: کدام اول؟» — the comparison page, written for
// comparison queries and answer engines. English twin:
// content/en/usa-o-1a-eb-1a-niw.ts.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';
import { TELEGRAM_URL } from './home';
import { USA_IRAN_STATUS_FA } from '@/lib/usa/travel-ban';

export const page: FaPage = {
  path: '/usa/o-1a-eb-1a-niw',
  title: 'O-1A یا EB-1A یا EB-2 NIW — فاندر کدام را اول ثبت کند؟',
  description:
    'مقایسه‌ی O-1A، EB-1A و EB-2 NIW برای بنیان‌گذاران: کدام موقت است و کدام گرین‌کارت، معیارها و استاندارد هر کدام، و ترتیب منطقی برای پروفایل‌های مختلف.',
  keywords: ['تفاوت O1 و EB1', 'EB1A یا NIW', 'O-1A یا EB-1A', 'مقایسه NIW و EB1', 'کدام ویزای آمریکا برای فاندر'],
  updated: '2026-10-12',
  status: USA_IRAN_STATUS_FA,
  facts: [
    { label: 'O-1A', value: 'ویزای موقت', note: '۳ از ۸ معیار؛ کارفرما یا agent ثبت می‌کند' },
    { label: 'EB-1A', value: 'گرین‌کارت', note: '۳ از ۱۰ معیار با شهرت پایدار؛ خوددرخواستی' },
    { label: 'EB-2 NIW', value: 'گرین‌کارت', note: 'مدرک ارشد یا معادل + سه شرط Dhanasar' },
  ],
  hero: {
    eyebrow: 'آمریکا · مقایسه‌ی مسیرها',
    headline: 'O-1A، EB-1A یا NIW: سؤال درست «کدام» نیست، «به چه ترتیبی» است',
    sub: 'این سه مسیر رقیب نیستند. هر سه از یک جنس شواهد تغذیه می‌کنند و برای بیشتر فاندرها پشت سر هم می‌آیند. این صفحه می‌گوید هر کدام چه می‌خواهد و از کدام شروع کنید.',
    cta: { label: 'جایگاه خودتان را ببینید', href: '/usa/assessment' },
  },

  sections: [
    {
      heading: 'سه مسیر در یک نگاه',
      body: [],
      bullets: [
        'O-1A ویزای کار موقت است. سه معیار از هشت معیار USCIS لازم است. کارفرمای آمریکایی، که می‌تواند شرکت خودتان باشد، یا یک agent پتیشن را ثبت می‌کند. اعتبار اولیه تا ۳ سال است.',
        'EB-1A گرین‌کارت است و خودتان برای خودتان درخواست می‌دهید. معیارهایش شبیه O-1A است، اما ۳ از ۱۰ معیار با استانداردی بسیار بالاتر: شهرت پایدار ملی یا بین‌المللی و جایگاه در بالای حوزه.',
        'EB-2 NIW هم گرین‌کارت و خوددرخواستی است. شرط پایه مدرک کارشناسی ارشد یا کارشناسی با ۵ سال سابقه‌ی پیش‌رونده است، و پرونده با سه شرط Matter of Dhanasar سنجیده می‌شود: ارزش و اهمیت ملی کار، جایگاه مناسب شما برای پیشبرد آن، و اینکه در مجموع صرف‌نظر از الزام پیشنهاد کار به نفع آمریکا باشد.',
      ],
    },
    {
      heading: 'تفاوت اصلی: شهرت شما یا اهمیت کارتان',
      body: [
        'O-1A و EB-1A درباره‌ی شما هستند: آیا جزو بالای حوزه‌ی خود هستید؟ NIW درباره‌ی کار شماست: آیا کاری که می‌خواهید در آمریکا انجام دهید اهمیت ملی دارد و شما برای انجامش جایگاه مناسبی دارید؟',
        'به همین دلیل فاندری که هنوز رسانه و جایزه ندارد اما مدرک ارشد دارد و در حوزه‌ای مثل سلامت، انرژی، هوش مصنوعی یا تولید پیشرفته کار می‌کند، ممکن است برای NIW آماده‌تر از O-1A باشد. جذب سرمایه و شهرت شرط مستقل NIW نیستند، اما بیزنس‌پلن واقعی و شواهد پیشرفت لازم است.',
      ],
    },
    {
      heading: 'ترتیب منطقی برای سه پروفایل رایج',
      body: [],
      bullets: [
        'رسانه، داوری یا نقش کلیدی دارید: اول O-1A برای ورود و کار. هم‌زمان شواهد را ادامه دهید و وقتی شهرت پایدار شد، EB-1A ثبت کنید. NIW را هم به‌عنوان پرونده‌ی موازی در نظر بگیرید.',
        'مدرک ارشد دارید و در حوزه‌ای با اهمیت ملی کار می‌کنید، اما شواهد O-1A ندارید: NIW را جدی بررسی کنید و هم‌زمان معیارهای O-1A را بسازید.',
        'هیچ‌کدام هنوز آماده نیست: ۹ تا ۱۲ ماه ساختن شواهد. ساختن سه معیار O-1A معمولاً هم‌زمان پرونده‌ی NIW را هم قوی‌تر می‌کند.',
      ],
    },
    {
      heading: 'چرا اول موقت، بعد گرین‌کارت',
      body: [
        'ثبت پتیشن گرین‌کارت دلیل رد O-1 نیست، پس داشتن O-1A و ساختن پرونده‌ی گرین‌کارت با هم تعارض ندارد. ویزای موقت به شما اجازه می‌دهد در آمریکا کار کنید و همان شواهدی را بسازید که پرونده‌ی EB-1A را قوی می‌کند.',
        'برعکس، ثبت زودهنگام EB-1A با شواهد ناکافی می‌تواند به رد پرونده‌ای منجر شود که بعداً باید توضیحش را بدهید.',
      ],
    },
  ],

  faqs: [
    {
      q: 'تفاوت O-1A و EB-1A چیست؟',
      a: 'O-1A ویزای کار موقت است و ۳ از ۸ معیار می‌خواهد؛ EB-1A گرین‌کارت است و ۳ از ۱۰ معیار با استانداردی بسیار بالاتر و شهرت پایدار می‌خواهد. معیارها شبیه‌اند، اما میزان شواهد لازم متفاوت است.',
    },
    {
      q: 'NIW آسان‌تر است یا EB-1A؟',
      a: 'به پروفایل بستگی دارد. EB-1A درباره‌ی جایگاه شما در بالای حوزه است؛ NIW درباره‌ی اهمیت ملی کار شماست و مدرک ارشد یا معادل آن را می‌خواهد. برای بسیاری از متخصصان و فاندرها NIW واقع‌بینانه‌تر است.',
    },
    {
      q: 'آیا می‌توانم EB-1A و NIW را هم‌زمان ثبت کنم؟',
      a: 'بله، ثبت هم‌زمان دو پتیشن مهاجرتی ممکن است و برخی متقاضیان این کار را می‌کنند. هزینه و استراتژی آن را با وکیل بسنجید.',
    },
    {
      q: 'آیا برای NIW به جذب سرمایه یا شهرت نیاز دارم؟',
      a: 'نه به‌عنوان شرط مستقل. اما برای فاندر، شواهدی مثل سرمایه‌گذاری، درآمد، مشتری و حمایت متخصصان به نشان دادن «جایگاه مناسب» کمک می‌کند، و بیزنس‌پلن واقعی لازم است.',
    },
  ],
  sources: [
    { label: 'USCIS — O-1 visa: individuals with extraordinary ability or achievement', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement' },
    { label: 'USCIS — Employment-based immigration: first preference (EB-1)', url: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1' },
    { label: 'USCIS — Employment-based immigration: second preference (EB-2, incl. national interest waiver)', url: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-second-preference-eb-2' },
    { label: 'USCIS Policy Manual — Volume 6, Part F, Chapter 2 (extraordinary ability)', url: 'https://www.uscis.gov/policy-manual/volume-6-part-f-chapter-2' },
    { label: 'USCIS Policy Manual — Volume 6, Part F, Chapter 5 (advanced degree or exceptional ability, NIW)', url: 'https://www.uscis.gov/policy-manual/volume-6-part-f-chapter-5' },
  ],

  closing: [
    { label: 'ارزیابی آمادگی آمریکا', href: '/usa/assessment' },
    { label: 'راهنمای EB-2 NIW', href: '/usa-eb2-niw' },
    { label: 'در تلگرام بپرسید', href: TELEGRAM_URL },
  ],
};
