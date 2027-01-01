// ============================================================================
// content/fa/article-next-step.ts
// Copy of the single closing block of Persian articles
// (components/silk-road/journal/SrArticleNextStep). Links are the site's own.
// ============================================================================
export const nextStep = {
  eyebrow: 'قدم بعدی',
  title: 'آمادگی استارتاپ خود را بسنجید',
  body: 'پیش از آنکه برای یک مسیر هزینه کنید، آن را بشناسید. از یکی از این سه راه شروع کنید.',
  contactLabel: 'راه‌های تماس',
  steps: [
    { n: '۰۱', label: 'ارزیابی رایگان مسیر', sub: 'چند پرسش درباره‌ی تیم و ایده، و مسیرهایی که به شما می‌خورد.', cta: 'شروع ارزیابی', href: '/which-path' },
    { n: '۰۲', label: 'رزرو جلسه مشاوره', sub: 'یک زمان انتخاب کنید و پرسش‌هایتان را با تیم مطرح کنید.', cta: 'انتخاب زمان', href: '/book-meeting' },
    { n: '۰۳', label: 'تماس با تیم', sub: 'پیام بدهید؛ تیم ویزارودز پاسخ می‌دهد.', cta: 'ارسال پیام', href: '/contact' },
  ],
} as const;
