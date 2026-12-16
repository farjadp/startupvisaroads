// ============================================================================
// components/silk-road/journal/ui.ts
// Shared class strings and interface words of the v2 magazine (templates
// 09–12). Words here are control labels and headings that carry no claim;
// every title, excerpt, date, count and category comes from the database.
// ============================================================================
import { toPersianDigits } from '@/lib/fa/format';

/** Navy ring on light grounds (gold on white is 2.40:1 and fails 1.4.11; spec 09 §2). */
export const focusNavy = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-navy';
/** Gold ring on navy and on photographs only. */
export const focusGold = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-sr-saffron';
/** One link per card: the title's anchor stretched over the card; the ring is drawn on its ::after. */
export const stretched = "outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[inherit] after:content-[''] focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-offset-[3px]";

export const journalWords = {
  // 09 (spec 09 §9)
  title: 'مجله',
  subtitle: 'آخرین تحلیل‌ها، راهنماهای گام‌به‌گام مهاجرت استارتاپی و قوانین مهاجرتی روز دنیا.',
  searchLabel: 'جست‌وجو در مقاله‌ها',
  searchPlaceholder: 'جست‌وجو در مقاله‌ها…',
  searchButton: 'جست‌وجو',
  searchEmpty: 'عبارتی بنویسید.',
  suggestNone: 'مقاله‌ای با این عبارت پیدا نشد. برای جست‌وجوی کامل Enter بزنید.',
  suggestCount: (n: string) => `${n} پیشنهاد`,
  allArticles: 'همه‌ی مقاله‌ها',
  categoriesNav: 'دسته‌های مجله',
  featuredBadge: 'تازه‌ترین مقاله',
  readArticle: 'مطالعه‌ی مقاله',
  latest: 'تازه‌های مجله',
  archiveLink: 'آرشیو مجله',
  folioLabel: 'صفحه‌های آرشیو',
  pagerNav: 'صفحه‌بندی آرشیو',
  guidesHeading: 'راهنمای مقصدها',
  guideSub: 'راهنمای کامل',
  emptyMagazine: 'هنوز مقاله‌ای منتشر نشده است.',
  // 10 (spec 10 §9)
  home: 'خانه',
  /** The live breadcrumb name (blog/[slug] and category pages; JSON-LD keeps it). */
  journalCrumb: 'مجله خبری',
  archiveCrumb: 'آرشیو',
  archiveTitle: 'آرشیو مجله',
  back: 'بازگشت به مجله',
  railHeading: 'دسته‌بندی‌ها',
  allCategories: 'همه‌ی دسته‌ها',
  allShort: 'همه',
  clearFilters: 'پاک کردن فیلترها',
  clearSearch: 'پاک کردن جست‌وجو',
  searchHint: (n: string) => `جست‌وجو در عنوان و خلاصه‌ی ${n} مقاله`,
  sortLabel: 'مرتب‌سازی',
  sortNewest: 'جدیدترین',
  sortOldest: 'قدیمی‌ترین',
  sortShortest: 'کوتاه‌ترین',
  apply: 'اعمال',
  viewLabel: 'حالت نمایش',
  viewGrid: 'شبکه‌ای',
  viewList: 'فهرستی',
  listHeading: 'فهرست مقاله‌ها',
  pageOf: (n: string, t: string) => `صفحه‌ی ${n} از ${t}`,
  prev: 'قبلی',
  next: 'بعدی',
  allPages: 'همه‌ی صفحه‌ها',
  minutesRead: (m: string) => `${m} دقیقه مطالعه`,
  emptyFilter: 'مقاله‌ای با این جست‌وجو یا دسته‌بندی پیدا نشد.',
  emptyFilterBody: 'املای عبارت را بررسی کنید یا دسته‌ی دیگری را ببینید.',
  emptyCategory: 'در این دسته هنوز مقاله‌ای نیست.',
  // 11 (spec 11 §9)
  countInCategory: (n: string) => `${n} مقاله در این دسته`,
  fullGuide: (label: string) => `راهنمای کامل مسیر ${label}`,
  countriesLabel: 'انتخاب کشور',
  allCountries: 'همه‌ی کشورها',
  searchCategory: 'جست‌وجو در این دسته',
  searchCategoryPlaceholder: 'جست‌وجو در این دسته…',
  guidesSubEurope: 'مسیرهای اصلی استارتاپ در اروپا',
  otherShelves: 'دسته‌های دیگر',
  selectedCountry: 'کشور انتخاب‌شده',
  emptyShelf: 'هنوز مقاله‌ای در این دسته منتشر نشده است.',
  emptyCategoryFilter: 'مقاله‌ای با این جست‌وجو یا کشور در این دسته پیدا نشد.',
  emptyCategoryFilterBody: 'املای عبارت را بررسی کنید یا کشور دیگری را انتخاب کنید.',
  searchWholeJournal: 'جست‌وجو در کل مجله',
  allInMagazine: 'همه‌ی مقاله‌های مجله',
  // 16 (spec 16 §9). New strings, در انتظار تأیید فرشاد: every one below
  // except sortRelevant (Stitch's own label) and faqLink (the live nav label).
  searchTitle: 'نتایج جست‌وجو',
  searchCrumb: 'جست‌وجو',
  searchCardLabel: 'جست‌وجو در مجله',
  searchPending: 'در حال جست‌وجو…',
  scopeLabel: 'نوع نتیجه',
  scopeAll: 'همه',
  scopeArticles: 'مقاله‌ها',
  scopeGuides: 'راهنماها و ابزارها',
  scopeSaid: (n: string) => `${n} نتیجه`,
  categorySelect: 'دسته‌بندی',
  sortRelevant: 'مرتبط‌ترین',
  guidesResults: 'راهنماها و ابزارها',
  articlesResults: 'مقاله‌ها',
  kindGuide: 'راهنما',
  kindTool: 'ابزار',
  moreGuides: 'همه‌ی مقصدها و مقایسه',
  fewArticles: 'مقاله‌ای با این عبارت پیدا نشد؛ راهنماهای بالا را ببینید.',
  refine: 'پالایش نتایج',
  quickTopics: 'موضوعات سریع',
  allJournalCategories: 'همه‌ی دسته‌های مجله',
  /** «برای «‹q›» نتیجه‌ای پیدا نشد.», split around the query (it sits in a <bdi>). */
  emptySearch: ['برای «', '» نتیجه‌ای پیدا نشد.'] as const,
  emptySearchIn: (category: string) => [`در ${category} نتیجه‌ای برای «`, '» پیدا نشد.'] as const,
  emptySearchBody: 'املای عبارت را بررسی کنید یا عبارت کوتاه‌تری بنویسید.',
  searchAllCategories: 'جست‌وجو در همه‌ی دسته‌ها',
  /** The live header label of /fa/faq (lib/nav.ts), not a new string. */
  faqLink: 'سؤالات متداول',
  resultsPager: 'صفحه‌بندی نتایج',
  // 12 (spec 12 §9)
  author: 'تیم تحریریه استارتاپ ویزا رودز',
  reviewed: 'بازبینی:',
  published: 'انتشار:',
  updated: 'به‌روزرسانی:',
  shortAnswer: 'پاسخ کوتاه',
  ledger: 'شناسنامه‌ی مقاله',
  toc: 'فهرست مطالب',
  tocSections: (n: string) => `${n} بخش`,
  tools: 'ابزار مطالعه',
  textSize: 'اندازه‌ی متن',
  smaller: 'کوچک‌تر کردن متن',
  larger: 'بزرگ‌تر کردن متن',
  textStep: (k: string) => `اندازه‌ی متن: ${k} از ۸`,
  copy: 'کپی پیوند مقاله',
  copied: 'پیوند مقاله کپی شد',
  copyFailed: 'کپی نشد. نشانی را از نوار مرورگر بردارید.',
  share: 'اشتراک‌گذاری مقاله',
  shareX: 'اشتراک در ایکس',
  shareLinkedin: 'اشتراک در لینکدین',
  shareTelegram: 'اشتراک در تلگرام',
  faq: 'پرسش‌های پرتکرار',
  sources: 'منابع',
  tags: 'برچسب‌ها',
  moreIn: (label: string) => `بیشتر در ${label}`,
  allIn: (label: string) => `همه‌ی مقاله‌های ${label}`,
  related: 'مطالعه پیشنهادی',
  endMark: 'پایان',
  guideCta: (name: string) => `راهنمای ${name}`,
  guideCtaLine: (name: string) => `راهنمای ${name} را بخوانید یا مسیر مناسب تیم‌تان را بسنجید.`,
  assessment: 'ارزیابی رایگان مسیر',
  serviceBadge: 'سرویس پیشنهادی مرتبط',
  serviceButton: 'مشاهده جزئیات سرویس',
  contactTitle: 'آماده‌اید مسیر مهاجرتی خود را آغاز کنید؟',
  contactBody: 'با خدمات برنامه‌ریزی کسب‌وکار، مدل‌سازی مالی و آماده‌سازی پیچ‌دک آشنا شوید.',
  contactButton: 'تماس با تیم',
  suvLink: 'وضعیت کامل برنامه و مسیرهای باز',
  facts: {
    level: 'سطح مقاله',
    suitableFor: 'مناسب برای',
    actionability: 'میزان کاربردی بودن',
    keyBenefit: 'دستاورد کلیدی',
    requirements: 'پیش‌نیازها',
  } as Record<string, string>,
} as const;

// ---------------------------------------------------------------------------
// English (the /en v2 magazine, siteV2TemplateFor('en', 'blog')). Words the
// live English pages already print are copied from them (blog/page.tsx,
// blog/[slug]/page.tsx, blog/category/[slug]/page.tsx `t`); the rest are
// control labels in plain English. Persian above is unchanged.
// ---------------------------------------------------------------------------

type Widen<T> = T extends string
  ? string
  : T extends (...args: infer A) => readonly [string, string]
    ? (...args: A) => readonly [string, string]
    : T extends (...args: infer A) => string
      ? (...args: A) => string
      : T extends readonly [string, string]
        ? readonly [string, string]
        : T extends Record<string, string>
          ? Record<string, string>
          : T;

/** The shape of the magazine words, one value per locale. */
export type JournalWords = { [K in keyof typeof journalWords]: Widen<(typeof journalWords)[K]> };

export type JournalLocale = 'fa' | 'en';

export const journalWordsEn: JournalWords = {
  // 09 — live: title, subtitle, allArticles, readArticle, featured, latest, search
  title: 'The Journal',
  subtitle: 'Insights, step-by-step guides, and regulatory updates on global startup visas and mobility.',
  searchLabel: 'Search articles',
  searchPlaceholder: 'Search articles...',
  searchButton: 'Search',
  searchEmpty: 'Type a word to search.',
  suggestNone: 'No article matches. Press Enter for the full search.',
  suggestCount: (n: string) => `${n} suggestions`,
  allArticles: 'All Articles',
  categoriesNav: 'Journal categories',
  featuredBadge: 'Featured Article',
  readArticle: 'Read Article',
  latest: 'Latest Publications',
  archiveLink: 'Journal archive',
  folioLabel: 'Archive pages',
  pagerNav: 'Archive pagination',
  guidesHeading: 'Destination guides',
  guideSub: 'Full guide',
  emptyMagazine: 'No articles found in this category.',
  // 10
  home: 'Home',
  /** The live breadcrumb name (blog/[slug] and category pages; JSON-LD keeps it). */
  journalCrumb: 'Journal',
  archiveCrumb: 'Archive',
  archiveTitle: 'The Journal',
  back: 'Back to Journal',
  railHeading: 'Categories',
  allCategories: 'All categories',
  allShort: 'All',
  clearFilters: 'Clear filters',
  clearSearch: 'Clear search',
  searchHint: (n: string) => `Searches the titles and summaries of ${n} articles`,
  sortLabel: 'Sort',
  sortNewest: 'Newest',
  sortOldest: 'Oldest',
  sortShortest: 'Shortest',
  apply: 'Apply',
  viewLabel: 'View',
  viewGrid: 'Grid',
  viewList: 'List',
  listHeading: 'Articles',
  pageOf: (n: string, t: string) => `Page ${n} of ${t}`,
  prev: 'Previous',
  next: 'Next',
  allPages: 'All pages',
  minutesRead: (m: string) => `${m} min read`,
  emptyFilter: 'No articles found in this category.',
  emptyFilterBody: 'Check the spelling or try another category.',
  emptyCategory: 'No articles have been published in this collection yet.',
  // 11 — live: archiveTitle (Collection Archive), back, empty state
  countInCategory: (n: string) => (n === '1' ? '1 article found.' : `${n} articles found.`),
  fullGuide: (label: string) => `${label} guide`,
  countriesLabel: 'Country',
  allCountries: 'All countries',
  searchCategory: 'Search this category',
  searchCategoryPlaceholder: 'Search this category...',
  guidesSubEurope: 'Startup routes in Europe',
  otherShelves: 'Other categories',
  selectedCountry: 'Selected country',
  emptyShelf: 'No articles have been published in this collection yet.',
  emptyCategoryFilter: 'No article in this category matches.',
  emptyCategoryFilterBody: 'Check the spelling or choose another country.',
  searchWholeJournal: 'Search the whole Journal',
  allInMagazine: 'All Journal articles',
  // 16
  searchTitle: 'Search results',
  searchCrumb: 'Search',
  searchCardLabel: 'Search the Journal',
  searchPending: 'Searching…',
  scopeLabel: 'Result type',
  scopeAll: 'All',
  scopeArticles: 'Articles',
  scopeGuides: 'Guides and tools',
  scopeSaid: (n: string) => `${n} results`,
  categorySelect: 'Category',
  sortRelevant: 'Most relevant',
  guidesResults: 'Guides and tools',
  articlesResults: 'Articles',
  kindGuide: 'Guide',
  kindTool: 'Tool',
  moreGuides: 'All destinations',
  fewArticles: 'No article matches; see the guides above.',
  refine: 'Refine results',
  quickTopics: 'Quick topics',
  allJournalCategories: 'All Journal categories',
  emptySearch: ['No results for “', '”.'] as const,
  emptySearchIn: (category: string) => [`No results in ${category} for “`, '”.'] as const,
  emptySearchBody: 'Check the spelling or try a shorter phrase.',
  searchAllCategories: 'Search all categories',
  faqLink: 'FAQ',
  resultsPager: 'Results pagination',
  // 12 — live: author, published, updated, shortAnswer, ledger, faq, service, contact
  author: 'VisaRoads Editorial Team',
  reviewed: 'Reviewed by',
  published: 'Published',
  updated: 'Updated',
  shortAnswer: 'Key takeaway',
  ledger: 'Article Quick Facts',
  toc: 'Contents',
  tocSections: (n: string) => (n === '1' ? '1 section' : `${n} sections`),
  tools: 'Reading tools',
  textSize: 'Text size',
  smaller: 'Smaller text',
  larger: 'Larger text',
  textStep: (k: string) => `Text size: ${k} of 8`,
  copy: 'Copy link',
  copied: 'Link copied',
  copyFailed: 'Could not copy. Take the address from the browser bar.',
  share: 'Share Article',
  shareX: 'Share on X',
  shareLinkedin: 'Share on LinkedIn',
  shareTelegram: 'Share on Telegram',
  faq: 'Frequently asked questions',
  sources: 'Sources',
  tags: 'Tags',
  moreIn: (label: string) => `More in ${label}`,
  allIn: (label: string) => `All ${label} articles`,
  related: 'RECOMMENDED READING',
  endMark: 'End',
  guideCta: (name: string) => `${name} guide`,
  guideCtaLine: (name: string) => `Read the ${name} guide or check which route fits your team.`,
  assessment: 'Free route assessment',
  serviceBadge: 'RECOMMENDED SERVICE',
  serviceButton: 'View Service Details',
  contactTitle: 'Ready to architect your startup path?',
  contactBody: 'Explore business planning, financial modelling, and pitch-deck preparation services.',
  contactButton: 'Contact the Team',
  suvLink: 'Routes open today',
  facts: {
    level: 'Article Level',
    suitableFor: 'Suitable For',
    actionability: 'Actionability Level',
    keyBenefit: 'Key Benefit',
    requirements: 'Requirements',
  },
};

/** The magazine words for a locale; Persian is the default. */
export function journalWordsFor(locale: JournalLocale | string = 'fa'): JournalWords {
  return locale === 'en' ? journalWordsEn : journalWords;
}

/** Digits for a locale: Persian digits on /fa, Latin on /en. */
export function journalDigits(locale: JournalLocale | string = 'fa'): (n: number | string) => string {
  return locale === 'en' ? (n) => String(n) : (n) => toPersianDigits(n);
}

/** The forward arrow of a reading direction: ← in Persian, → in English. */
export const forwardArrow = (locale: JournalLocale | string = 'fa') => (locale === 'en' ? '→' : '←');
/** The back arrow: → in Persian, ← in English. */
export const backArrow = (locale: JournalLocale | string = 'fa') => (locale === 'en' ? '←' : '→');
