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
  author: 'تیم تحریریه VisaRoads',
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
  title: 'Журнал',
  subtitle: 'Аналитика, пошаговые путеводители и новости регулирования о стартап-визах и международной мобильности.',
  searchLabel: 'Поиск по статьям',
  searchPlaceholder: 'Поиск по статьям...',
  searchButton: 'Найти',
  searchEmpty: 'Введите слово для поиска.',
  suggestNone: 'Подходящих статей нет. Нажмите Enter для полного поиска.',
  suggestCount: (n: string) => `${n} — число подсказок`,
  allArticles: 'Все статьи',
  categoriesNav: 'Разделы журнала',
  featuredBadge: 'Избранная статья',
  readArticle: 'Читать статью',
  latest: 'Последние публикации',
  archiveLink: 'Архив журнала',
  folioLabel: 'Страницы архива',
  pagerNav: 'Навигация по архиву',
  guidesHeading: 'Путеводители по направлениям',
  guideSub: 'Полный путеводитель',
  emptyMagazine: 'В этом разделе статей нет.',
  // 10
  home: 'Главная',
  /** The live breadcrumb name (blog/[slug] and category pages; JSON-LD keeps it). */
  journalCrumb: 'Журнал',
  archiveCrumb: 'Архив',
  archiveTitle: 'Журнал',
  back: 'Назад к журналу',
  railHeading: 'Разделы',
  allCategories: 'Все разделы',
  allShort: 'Все',
  clearFilters: 'Сбросить фильтры',
  clearSearch: 'Очистить поиск',
  searchHint: (n: string) => `Поиск по заголовкам и аннотациям статей (${n} в архиве)`,
  sortLabel: 'Сортировка',
  sortNewest: 'Сначала новые',
  sortOldest: 'Сначала старые',
  sortShortest: 'Сначала короткие',
  apply: 'Применить',
  viewLabel: 'Вид',
  viewGrid: 'Сетка',
  viewList: 'Список',
  listHeading: 'Статьи',
  pageOf: (n: string, t: string) => `Страница ${n} из ${t}`,
  prev: 'Назад',
  next: 'Далее',
  allPages: 'Все страницы',
  minutesRead: (m: string) => `${m} мин чтения`,
  emptyFilter: 'В этом разделе статей нет.',
  emptyFilterBody: 'Проверьте написание или выберите другой раздел.',
  emptyCategory: 'В этой подборке пока нет опубликованных статей.',
  // 11 — live: archiveTitle (Collection Archive), back, empty state
  countInCategory: (n: string) => (n === '1' ? 'Найдена 1 статья.' : `${n} — столько статей найдено.`),
  fullGuide: (label: string) => `${label}: путеводитель`,
  countriesLabel: 'Страна',
  allCountries: 'Все страны',
  searchCategory: 'Поиск в этом разделе',
  searchCategoryPlaceholder: 'Поиск в этом разделе...',
  guidesSubEurope: 'Стартап-маршруты в Европе',
  otherShelves: 'Другие разделы',
  selectedCountry: 'Выбранная страна',
  emptyShelf: 'В этой подборке пока нет опубликованных статей.',
  emptyCategoryFilter: 'В этом разделе нет подходящих статей.',
  emptyCategoryFilterBody: 'Проверьте написание или выберите другую страну.',
  searchWholeJournal: 'Искать по всему журналу',
  allInMagazine: 'Все статьи журнала',
  // 16
  searchTitle: 'Результаты поиска',
  searchCrumb: 'Поиск',
  searchCardLabel: 'Поиск по журналу',
  searchPending: 'Идёт поиск…',
  scopeLabel: 'Тип результата',
  scopeAll: 'Все',
  scopeArticles: 'Статьи',
  scopeGuides: 'Путеводители и инструменты',
  scopeSaid: (n: string) => `${n} — число результатов`,
  categorySelect: 'Раздел',
  sortRelevant: 'Наиболее релевантные',
  guidesResults: 'Путеводители и инструменты',
  articlesResults: 'Статьи',
  kindGuide: 'Путеводитель',
  kindTool: 'Инструмент',
  moreGuides: 'Все направления',
  fewArticles: 'Подходящих статей нет; см. путеводители выше.',
  refine: 'Уточнить результаты',
  quickTopics: 'Популярные темы',
  allJournalCategories: 'Все разделы журнала',
  emptySearch: ['Нет результатов по запросу “', '”.'] as const,
  emptySearchIn: (category: string) => [`Нет результатов в разделе ${category} по запросу “`, '”.'] as const,
  emptySearchBody: 'Проверьте написание или попробуйте более короткую фразу.',
  searchAllCategories: 'Искать во всех разделах',
  faqLink: 'FAQ',
  resultsPager: 'Навигация по результатам',
  // 12 — live: author, published, updated, shortAnswer, ledger, faq, service, contact
  author: 'Редакция VisaRoads',
  reviewed: 'Проверено:',
  published: 'Опубликовано',
  updated: 'Обновлено',
  shortAnswer: 'Главное',
  ledger: 'Коротко о статье',
  toc: 'Содержание',
  tocSections: (n: string) => (n === '1' ? '1 раздел' : `${n} разд.`),
  tools: 'Инструменты чтения',
  textSize: 'Размер текста',
  smaller: 'Уменьшить текст',
  larger: 'Увеличить текст',
  textStep: (k: string) => `Размер текста: ${k} из 8`,
  copy: 'Копировать ссылку',
  copied: 'Ссылка скопирована',
  copyFailed: 'Не удалось скопировать. Возьмите адрес из адресной строки браузера.',
  share: 'Поделиться статьёй',
  shareX: 'Поделиться в X',
  shareLinkedin: 'Поделиться в LinkedIn',
  shareTelegram: 'Поделиться в Telegram',
  faq: 'Частые вопросы',
  sources: 'Источники',
  tags: 'Теги',
  moreIn: (label: string) => `Ещё в разделе ${label}`,
  allIn: (label: string) => `Раздел ${label}: все статьи`,
  related: 'РЕКОМЕНДУЕМ ПРОЧИТАТЬ',
  endMark: 'Конец',
  guideCta: (name: string) => `${name}: путеводитель`,
  guideCtaLine: (name: string) => `Прочитайте путеводитель: ${name} — или проверьте, какой маршрут подходит вашей команде.`,
  assessment: 'Бесплатная оценка маршрута',
  serviceBadge: 'РЕКОМЕНДУЕМАЯ УСЛУГА',
  serviceButton: 'Подробнее об услуге',
  contactTitle: 'Готовы выстроить путь вашего стартапа?',
  contactBody: 'Узнайте об услугах по бизнес-планированию, финансовому моделированию и подготовке питч-дека.',
  contactButton: 'Связаться с командой',
  suvLink: 'Маршруты, открытые сегодня',
  facts: {
    level: 'Уровень статьи',
    suitableFor: 'Для кого',
    actionability: 'Практическая применимость',
    keyBenefit: 'Главная польза',
    requirements: 'Требования',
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
