// ============================================================================
// content/fa/idea-booking.ts
// Copy of /fa/idea-assessment/book: the 30-minute session that opens the idea
// assessment tool. The flow is the general booking's own (content/fa/booking.ts)
// with the few sentences that differ. Hours and the two-a-day limit are
// lib/booking/config.ts ideaRules (Farjad, 22 Dec 2026).
// ============================================================================
import { flow } from './booking';
import type { FlowCopy } from '@/content/en/booking';

export const IDEA_BOOK_PATH = '/idea-assessment/book';

const ideaFlow: FlowCopy = {
  ...flow,
  railLabel: 'مرحله‌های رزرو',
  steps: ['درباره‌ی ایده', 'اطلاعات شما', 'زمان جلسه', 'بازبینی و تأیید'],
  stepShort: ['ایده', 'شما', 'زمان', 'تأیید'],
  time: { ...flow.time, lead: 'جلسه‌ی آنلاین ۳۰ دقیقه‌ای و رایگان در Google Meet.', next: 'ادامه: بازبینی' },
  details: {
    ...flow.details,
    next: 'ادامه: انتخاب زمان',
    consent: 'موافقم ⁦VisaRoads Inc.⁩ جواب‌ها و اطلاعات تماس این فرم را برای آماده شدن و هماهنگی همین جلسه نگه دارد و با من تماس بگیرد.',
  },
  errors: { ...flow.errors, ...{ codeEmail: 'کد تخفیف برای این ایمیل نیست. ایمیلی را بنویسید که کد برایش فرستاده شده، یا به مرحله‌ی قبل برگردید و کد را پاک کنید.' } },
  review: {
    ...flow.review,
    route: 'کشور',
    stage: 'وضعیت',
    horizon: 'پکیج',
    note: 'ایده',
    existsTitle: 'با این ایمیل یک جلسه گرفته‌اید',
    exists: 'هر تیم یک جلسه‌ی ارزیابی ایده می‌گیرد. برای تغییر زمان، از لینک «لغو یا رزرو دوباره» در دعوت‌نامه‌ی گوگل استفاده کنید یا در تلگرام بنویسید.',
  },
  done: { ...flow.done, title: 'جلسه‌ی ارزیابی ایده رزرو شد', lengthValue: '۳۰ دقیقه · Google Meet' },
  eventTitle: (ref: string) => `جلسه‌ی ارزیابی ایده · VisaRoads · ${ref}`,
};

export const ideaBooking = {
  meta: {
    title: 'رزرو جلسه‌ی ارزیابی ایده',
    description: 'یک جلسه‌ی آنلاین ۳۰ دقیقه‌ای برای شروع ارزیابی ایده‌ی استارتاپ. اول چند سؤال کوتاه، بعد انتخاب زمان.',
  },
  crumb: 'رزرو جلسه',
  title: 'رزرو جلسه‌ی ارزیابی ایده',
  scope: {
    title: 'این رزرو فقط برای ارزیابی ایده است',
    body: 'برای انتخاب کشور، پرونده‌ی مهاجرتی، همکاری یا هر موضوع دیگر، از صفحه‌ی مشاوره وقت بگیرید.',
    link: 'رفتن به رزرو مشاوره',
  },
  aside: {
    title: 'در این ۳۰ دقیقه',
    list: ['ایده و تیم را مرور می‌کنیم.', 'می‌گوییم این ابزار به کارتان می‌آید یا نه.', 'اگر بیاید، دعوت‌نامه‌ی ورود را به ایمیلتان می‌فرستیم.'],
    factsTitle: 'خوب است بدانید',
    facts: ['جلسه آنلاین و رایگان است.', 'هر روز حداکثر دو جلسه داریم، بین ۱۰ صبح تا ۳ بعدازظهر به وقت تورنتو. ساعت‌ها در فرم به وقت خودتان نشان داده می‌شوند.', 'پیش از نوشتن جزئیات ایده در ابزار، قرارداد محرمانگی دوطرفه (NDA) امضا می‌کنیم.'],
  },
  idea: {
    title: 'درباره‌ی ایده',
    lead: 'با این جواب‌ها آماده به جلسه می‌آییم. بعد از این مرحله و اطلاعات تماس، زمان‌ها باز می‌شوند.',
    stage: {
      label: 'الان کجای راهید؟',
      options: [
        { value: 'idea', label: 'ایده دارم' },
        { value: 'mvp', label: 'نمونه‌ی اولیه دارم' },
        { value: 'revenue', label: 'مشتری یا درآمد دارم' },
        { value: 'none', label: 'هنوز ایده ندارم' },
      ],
    },
    country: {
      label: 'کدام کشور؟',
      options: [
        { value: 'denmark', label: 'دانمارک' },
        { value: 'finland', label: 'فنلاند' },
        { value: 'spain', label: 'اسپانیا' },
        { value: 'netherlands', label: 'هلند' },
        { value: 'turkey', label: 'ترکیه' },
        { value: 'unsure', label: 'هنوز نمی‌دانم' },
      ],
    },
    team: { label: 'چند بنیان‌گذار هستید؟', hint: 'خودتان را هم بشمارید.', options: ['1', '2', '3', '4', '5'].map((v, i) => ({ value: v, label: ['۱', '۲', '۳', '۴', '۵ یا بیشتر'][i] })) },
    plan: {
      label: 'کدام پکیج را در نظر دارید؟',
      hint: 'تعهدی نیست. در جلسه با هم تصمیم می‌گیریم.',
      options: [
        { value: 'idea-simple', label: 'ساده', detail: 'رایگان' },
        { value: 'idea-standard', label: 'معمولی', detail: '۱٬۰۰۰ دلار' },
        { value: 'idea-premium', label: 'پریمیوم', detail: '۵٬۰۰۰ دلار' },
      ],
    },
    code: {
      label: 'کد تخفیف',
      hint: 'اگر دارید. برای پکیج معمولی یا پریمیوم است.',
      apply: 'اعمال کد',
      checking: 'در حال بررسی…',
      done: (discount: string, plan: string, before: string, after: string) => `${discount} روی پکیج ${plan} اعمال شد: ${before} ← ${after}`,
      pick: (discount: string) => `کد درست است: ${discount}. پکیج را انتخاب کنید تا مبلغ نهایی را ببینید.`,
      moved: (plan: string) => `این کد فقط برای پکیج ${plan} است، پس پکیج شما را روی ${plan} گذاشتیم.`,
      personal: 'این کد فقط با ایمیل صاحبش کار می‌کند. در مرحله‌ی بعد همان ایمیل را بنویسید.',
      withPlan: (plan: string, price: string, code: string) => `${plan}، ${price} با کد ⁦${code}⁩`,
    },
    name: { label: 'اسم ایده یا تیم' },
    summary: {
      label: 'ایده در دو سه جمله',
      hint: 'چه مشکلی را برای چه کسی حل می‌کند؟ راز فنی ننویسید؛ جزئیات را بعد از امضای NDA در ابزار می‌نویسید.',
    },
    link: { label: 'لینک سایت یا دمو', hint: 'اگر دارید.' },
    optional: 'اختیاری',
    next: 'ادامه: اطلاعات شما',
    errorsTitle: 'این موارد را کامل کنید',
    errors: {
      ideaStage: 'بگویید الان کجای راهید.',
      ideaCountry: 'یک کشور را انتخاب کنید.',
      ideaTeam: 'تعداد بنیان‌گذارها را انتخاب کنید.',
      ideaPlan: 'یک پکیج را انتخاب کنید.',
      ideaName: 'اسم ایده یا تیم را بنویسید.',
      ideaSummary: 'ایده را در دو سه جمله بنویسید، بین ۲۰ تا ۶۰۰ نویسه.',
      codeUnknown: 'این کد را پیدا نکردیم. دوباره نگاه کنید یا خانه را خالی بگذارید.',
      codeExpired: 'این کد دیگر فعال نیست.',
      codeUsed: 'ظرفیت این کد پر شده است.',
      codePlan: 'این کد برای پکیجی که انتخاب کرده‌اید نیست. پکیج را عوض کنید یا کد را پاک کنید.',
      codeRate: 'چند بار پشت هم کد زده‌اید. ده دقیقه‌ی دیگر دوباره امتحان کنید یا خانه را خالی بگذارید.',
      codeFailed: 'کد بررسی نشد. اینترنت را ببینید و دوباره امتحان کنید.',
      ideaLink: 'لینک درست نیست. مثل ⁦example.com⁩ بنویسید یا خالی بگذارید.',
    } as Record<string, string>,
  },
  flow: ideaFlow,
};
