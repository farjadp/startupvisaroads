// ============================================================================
// content/fa/usa-assessment.ts
// /fa/usa/assessment — the intake for the US route. The form itself is
// components/usa/UsaAssessment.tsx (scoring in lib/usa/assessment.ts); this
// module is the page around it. English twin: content/en/usa-assessment.ts.
// ============================================================================
import type { FaPage } from '@/lib/fa/content';
import { TELEGRAM_URL } from './home';

export const page: FaPage = {
  path: '/usa/assessment',
  title: 'ارزیابی آمادگی آمریکا — O-1A و EB-2 NIW در دو دقیقه',
  description:
    'در دو دقیقه ببینید کجای مسیر آمریکا هستید: کدام معیارهای O-1A را دارید، شرط پایه‌ی EB-2 NIW را دارید یا نه، و پاسپورت شما کدام در را باز می‌کند.',
  keywords: ['ارزیابی ویزای O-1A', 'شرایط O1 آمریکا', 'آیا واجد شرایط NIW هستم', 'تست ویزای آمریکا', 'ارزیابی رایگان مهاجرت آمریکا'],
  updated: '2026-10-12',
  hero: {
    eyebrow: 'آمریکا · ارزیابی آمادگی',
    headline: 'پیش از وکیل، بدانید کجای مسیر هستید',
    sub: 'سه سؤال: پاسپورت، معیارهای O-1A و شرایط پایه‌ی NIW. نتیجه همان لحظه نمایش داده می‌شود و برای دیدنش لازم نیست چیزی بفرستید. اگر خواستید، نتیجه را برای ما بفرستید تا خودمان بخوانیم و بگوییم اول چه چیزی را بسازید.',
    cta: { label: 'شروع ارزیابی', href: '/usa/assessment#assessment' },
  },

  sections: [
    {
      heading: 'این ارزیابی چه چیزی را می‌سنجد',
      body: [
        'این ارزیابی نظر حقوقی نیست و جای وکیل را نمی‌گیرد. کارش این است که سه چیز را روشن کند: آیا پاسپورت شما اصلاً اجازه‌ی ورود به این مسیرها را می‌دهد، چند معیار O-1A را امروز می‌توانید مستند کنید، و آیا شرط پایه‌ی EB-2 NIW را دارید.',
        'معیاری را بزنید که با مدرکی قابل‌بررسی برای یک غریبه ثابت می‌شود. اگر شک دارید، نزنید. ارزیابی خوش‌بینانه فقط زمان شما را هدر می‌دهد.',
      ],
    },
  ],

  faqs: [
    {
      q: 'آیا این ارزیابی رایگان است؟',
      a: 'بله. نتیجه همان لحظه نمایش داده می‌شود و ارسال آن برای ما هم هزینه‌ای ندارد.',
    },
    {
      q: 'آیا نتیجه‌ی این ارزیابی یعنی واجد شرایط ویزا هستم؟',
      a: 'خیر. این یک فیلتر آمادگی است، نه نظر حقوقی. تصمیم نهایی درباره‌ی پرونده با وکیل مهاجرت آمریکایی و در نهایت با USCIS است.',
    },
    {
      q: 'بعد از ارسال چه اتفاقی می‌افتد؟',
      a: 'ارزیابی را خودمان می‌خوانیم و ظرف چند روز کاری با ایمیل جواب می‌دهیم. اگر مسیر آمریکا برای شما واقع‌بینانه نباشد، همین را می‌گوییم.',
    },
  ],
  sources: [
    { label: 'USCIS — O-1 visa: individuals with extraordinary ability or achievement', url: 'https://www.uscis.gov/working-in-the-united-states/temporary-workers/o-1-visa-individuals-with-extraordinary-ability-or-achievement' },
    { label: 'USCIS — Employment-based immigration: first preference (EB-1)', url: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-first-preference-eb-1' },
    { label: 'USCIS — Employment-based immigration: second preference (EB-2, incl. national interest waiver)', url: 'https://www.uscis.gov/working-in-the-united-states/permanent-workers/employment-based-immigration-second-preference-eb-2' },
  ],

  closing: [
    { label: 'برنامه‌ی آمادگی پرونده‌ی فاندر', href: '/usa/founder-readiness' },
    { label: 'مقایسه‌ی همه‌ی مسیرهای آمریکا', href: '/usa' },
    { label: 'در تلگرام بپرسید', href: TELEGRAM_URL },
  ],
};
