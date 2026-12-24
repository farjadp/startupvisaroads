// ============================================================================
// content/fa/usa-founder-readiness.ts
// «برنامه‌ی آمادگی پرونده‌ی فاندر برای آمریکا» — the US service page.
// English twin: content/en/usa-founder-readiness.ts.
//
// THREE DELIBERATE CHOICES:
//  - The name. Not "US visa services" or "O-1A applications": we do not file
//    and do not give US legal advice. The page says who does, in so many words.
//  - No instalment keyed to approval. The 20/60/20 structure on the European
//    and Canadian routes ties money to the evaluating body's approval; for the
//    US that reads as a non-lawyer promising an immigration outcome. Here the
//    fee is fixed per deliverable, and no figure appears (no-company-figures).
//  - No refund undertaking, for the same reason as Australia: there is no
//    evaluating body we prepare for, only a USCIS decision on an attorney's
//    filing.
// The partner attorney is not named until they have agreed in writing.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';
import { TELEGRAM_URL } from './home';
import { USA_IRAN_STATUS_FA } from '@/lib/usa/travel-ban';

export const page: FaPage = {
  path: '/usa/founder-readiness',
  title: 'برنامه‌ی آمادگی پرونده‌ی فاندر برای آمریکا — O-1A، EB-1A و NIW',
  description:
    'برنامه‌ی ۹ تا ۱۲ ماهه برای ساختن شواهد پرونده‌ی O-1A، EB-1A یا EB-2 NIW پیش از وکیل: سنجش پروفایل، نقشه‌ی شواهد، بیزنس‌پلن و data room. ثبت پتیشن با وکیل مهاجرت دارای مجوز در آمریکاست.',
  keywords: ['آماده سازی پرونده O-1A', 'مشاوره ویزای O1 فاندر', 'بیزنس پلن NIW', 'ساختن شواهد EB-1A', 'منتورشیپ ویزای آمریکا'],
  updated: '2026-10-12',
  status: USA_IRAN_STATUS_FA,
  entity: { name: 'آماده‌سازی پرونده‌ی فاندر برای آمریکا', provider: 'Startup Visa Roads', country: 'United States', type: 'Service' },
  facts: [
    { label: 'مدت برنامه', value: '۹ تا ۱۲ ماه', note: 'بسته به نقطه‌ی شروع' },
    { label: 'ثبت پتیشن', value: 'وکیل دارای مجوز در آمریکا', note: 'نه ما' },
    { label: 'خروجی نهایی', value: 'data room شواهد', note: 'آماده‌ی تحویل به وکیل' },
    { label: 'ساختار هزینه', value: 'ثابت برای هر خروجی', note: 'به تأیید ویزا وابسته نیست' },
  ],
  hero: {
    eyebrow: 'آمریکا · برنامه‌ی آمادگی',
    headline: 'وکیل پرونده را ثبت می‌کند. ما شواهدش را می‌سازیم.',
    sub: 'پرونده‌ی O-1A، EB-1A یا NIW روی مدرک بنا می‌شود، نه روی متن. بیشتر فاندرها وقتی سراغ وکیل می‌روند که هنوز مدرک کافی ندارند. این برنامه همان ۹ تا ۱۲ ماه قبل از وکیل است.',
    cta: { label: 'اول ارزیابی آمادگی', href: '/usa/assessment' },
  },

  sections: [
    {
      heading: 'تقسیم کار، به‌صراحت',
      body: [],
      bullets: [
        'کار ما: سنجش پروفایل، نقشه‌ی ساختن شواهد، همراهی در ساختن آن‌ها، بیزنس‌پلن، و مرتب کردن همه‌ی مدارک برای وکیل.',
        'کار وکیل: مشاوره‌ی حقوقی، انتخاب نهایی مسیر، نوشتن و ثبت پتیشن، و پاسخ به RFE.',
      ],
      callout: 'ما وکیل مهاجرت آمریکا نیستیم و مشاوره‌ی حقوقی آمریکا نمی‌دهیم. ثبت پتیشن و مشاوره‌ی حقوقی توسط وکیل مهاجرت دارای مجوز در آمریکا انجام می‌شود.',
    },
    {
      heading: 'چهار مرحله',
      body: [],
      bullets: [
        '۱. ارزیابی: پاسپورت، معیارهای O-1A، شرایط NIW و نقطه‌ی شروع شما. اگر مسیر آمریکا برای شما واقع‌بینانه نباشد، همین‌جا می‌گوییم.',
        '۲. نقشه‌ی شواهد: کدام سه معیار را بسازیم، با چه مدرکی، و در چه ترتیبی. برای بیشتر فاندرها داوری، رسانه و نقش کلیدی.',
        '۳. ساختن: همراهی ماهانه در ساختن شواهد، از پیدا کردن فرصت داوری تا مستند کردن اثر کار بیرون از شرکت خودتان. برای E-2 و NIW، بیزنس‌پلنی که وکیل بتواند روی آن استدلال کند.',
        '۴. تحویل: یک data room مرتب با همه‌ی مدارک، فهرست شواهد برای هر معیار، و یادداشتی برای وکیل درباره‌ی نقاط قوت و ضعف.',
      ],
    },
    {
      heading: 'هزینه',
      body: [
        'هزینه برای هر خروجی ثابت است و پیش از شروع، کتبی توافق می‌شود. هیچ بخشی از هزینه‌ی ما به تأیید ویزا وابسته نیست، چون ثبت پتیشن و تصمیم درباره‌ی آن دست ما نیست. هزینه‌ی وکیل جدا و مستقیم بین شما و وکیل است.',
      ],
    },
    {
      heading: 'برای چه کسی مناسب است',
      body: [
        'فاندری که تابعیتی دارد که مسیرهای آمریکا را برایش باز می‌کند، مثل شهروندی کانادا، و یا دو معیار O-1A دارد و روی سومی کار می‌کند، یا مدرک ارشد دارد و در حوزه‌ای با اهمیت ملی کار می‌کند.',
        'اگر فقط پاسپورت ایرانی دارید، صدور ویزای آمریکا در حال حاضر متوقف است. در این حالت پیشنهاد ما مسیر کانادا یا اروپاست، و شواهدی که برای آن مسیرها می‌سازید بعدها برای آمریکا هم به کار می‌آید.',
      ],
    },
  ],

  faqs: [
    {
      q: 'آیا شما پتیشن ویزای آمریکا را ثبت می‌کنید؟',
      a: 'خیر. ثبت پتیشن و مشاوره‌ی حقوقی کار وکیل مهاجرت دارای مجوز در آمریکاست. کار ما ساختن و مرتب کردن شواهد پیش از وکیل است.',
    },
    {
      q: 'آیا تأیید ویزا را تضمین می‌کنید؟',
      a: 'خیر. هیچ‌کس نمی‌تواند تأیید USCIS را تضمین کند. به همین دلیل هزینه‌ی ما به خروجی‌های مشخص بسته است، نه به تأیید ویزا.',
    },
    {
      q: 'چرا قیمت روی سایت نیست؟',
      a: 'چون دامنه‌ی کار به نقطه‌ی شروع شما بستگی دارد. بعد از ارزیابی، هزینه‌ی هر خروجی را کتبی و پیش از شروع می‌گوییم.',
    },
    {
      q: 'با پاسپورت ایرانی می‌توانم در این برنامه شرکت کنم؟',
      a: 'می‌توانید، اما تا وقتی محدودیت سفر برقرار است و تابعیت دوم ندارید، ثبت پرونده‌ی آمریکا ممکن نیست. پیش از شروع، این را صریح با هم بررسی می‌کنیم.',
    },
  ],
  sources: [
    { label: 'USCIS — O-1 visa: individuals with extraordinary ability or achievement', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement' },
    { label: 'USCIS — Employment-based immigration: first preference (EB-1)', url: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1' },
    { label: 'USCIS — Employment-based immigration: second preference (EB-2, incl. national interest waiver)', url: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-second-preference-eb-2' },
  ],

  closing: [
    { label: 'ارزیابی آمادگی آمریکا', href: '/usa/assessment' },
    { label: 'چرا پرونده‌های خوب رد می‌شوند', href: '/usa/why-petitions-fail' },
    { label: 'در تلگرام بپرسید', href: TELEGRAM_URL },
  ],
};
